import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import { XMLParser } from 'fast-xml-parser';

const PPTX_DIR = path.join(process.cwd(), 'pptx');
const OUTPUT_FILE = path.join(process.cwd(), 'extension', 'src', 'corporate_scaffold.json');

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });

interface Placeholder {
    type: string;
    idx: number;
}

interface SlideLayout {
    name: string;
    placeholders: Placeholder[];
    visualDescription: string;
}

interface Scaffold {
    themeName: string;
    layouts: SlideLayout[];
}

async function processPptxFiles() {
    if (!fs.existsSync(PPTX_DIR)) {
        console.error(`Directory not found: ${PPTX_DIR}`);
        return;
    }

    const files = fs.readdirSync(PPTX_DIR).filter(f => f.toLowerCase().endsWith('.pptx'));
    if (files.length === 0) {
        console.error(`No .pptx files found in: ${PPTX_DIR}`);
        return;
    }

    const allLayouts: Map<string, SlideLayout> = new Map();

    for (const file of files) {
        console.log(`Processing ${file}...`);
        const filePath = path.join(PPTX_DIR, file);
        const data = fs.readFileSync(filePath);
        const zip = await JSZip.loadAsync(data);

        // 1. Find all layouts in ppt/slideLayouts/*.xml
        const layoutFiles = Object.keys(zip.files).filter(p => p.startsWith('ppt/slideLayouts/slideLayout'));

        for (const lp of layoutFiles) {
            const content = await zip.files[lp].async('text');
            const jsonObj = parser.parse(content);

            const sldLayout = jsonObj['p:sldLayout'];
            const cSld = sldLayout?.['p:cSld'];
            if (!cSld) continue;

            const layoutName = sldLayout['@_name'] || lp.split('/').pop()?.replace('.xml', '') || 'Unnamed Layout';
            
            // Extract placeholders
            let placeholders: Placeholder[] = [];
            const spTree = cSld['p:spTree'];
            
            if (spTree) {
                const shapes = Array.isArray(spTree['p:sp']) ? spTree['p:sp'] : (spTree['p:sp'] ? [spTree['p:sp']] : []);
                for (const sp of shapes) {
                    const ph = sp['p:nvSpPr']?.['p:nvPr']?.['p:ph'];
                    if (ph) {
                        const type = ph['@_type'] || 'body';
                        if (type !== 'sldNum' && type !== 'dt' && type !== 'ftr') { // Ignore non-content placeholders
                            placeholders.push({
                                type,
                                idx: parseInt(ph['@_idx'] || '0', 10)
                            });
                        }
                    }
                }

                const pics = Array.isArray(spTree['p:pic']) ? spTree['p:pic'] : (spTree['p:pic'] ? [spTree['p:pic']] : []);
                for (const pic of pics) {
                    const ph = pic['p:nvPicPr']?.['p:nvPr']?.['p:ph'];
                    if (ph) {
                        placeholders.push({
                            type: 'pic',
                            idx: parseInt(ph['@_idx'] || '0', 10)
                        });
                    }
                }
            }
            
            // Structural Signature: just the sorted placeholder types and indices
            const layoutSignature = placeholders.map(p => `${p.type}${p.idx}`).sort().join('_') || 'empty';

            if (!allLayouts.has(layoutSignature) || (allLayouts.get(layoutSignature)!.name.includes('layout') && !layoutName.includes('layout'))) {
                allLayouts.set(layoutSignature, {
                    name: layoutName,
                    placeholders,
                    visualDescription: `Layout "${layoutName}" with content: ${placeholders.map(p => p.type).join(', ')}`
                });
            }
        }
    }

    const scaffold: Scaffold = {
        themeName: "Corporate Theme",
        layouts: Array.from(allLayouts.values())
    };

    // Ensure output directory exists
    const outputDir = path.dirname(OUTPUT_FILE);
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(scaffold, null, 2));
    console.log(`SUCCESS: Scaffold generated at ${OUTPUT_FILE} with ${scaffold.layouts.length} unique layouts.`);
}

processPptxFiles().catch(err => {
    console.error("ERROR during PPTX processing:", err);
    process.exit(1);
});
