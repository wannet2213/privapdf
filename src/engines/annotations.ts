import { PDFDocument, PDFHexString } from 'pdf-lib';
import { geometry } from './page-tools';

export type MarkKind = 'Highlight' | 'Underline' | 'StrikeOut' | 'Square' | 'Text';
export type Mark = { page: number; kind: MarkKind; x: number; y: number; w: number; h: number; text?: string };

// Coordinates are fractions of the visible, rotated sheet. Keep the original page content intact.
export async function annotatePdf(input: ArrayBuffer, marks: Mark[]) {
  const doc = await PDFDocument.load(input);
  const ctx = doc.context;
  for (const mark of marks) {
    const page = doc.getPage(mark.page);
    const { width, height, point, unit } = geometry(page);
    const l = mark.x * width, r = (mark.x + mark.w) * width;
    const t = (1 - mark.y) * height, b = (1 - mark.y - mark.h) * height;
    const quad = [point(l,t), point(r,t), point(l,b), point(r,b)];
    const x = Math.min(...quad.map(p => p[0])), y = Math.min(...quad.map(p => p[1]));
    const w = Math.max(...quad.map(p => p[0])) - x, h = Math.max(...quad.map(p => p[1])) - y;
    const common = { Type: 'Annot', Subtype: mark.kind, Rect: [x, y, x+w, y+h], P: page.ref, F: 4 };
    if (mark.kind === 'Text') {
      page.node.addAnnot(ctx.register(ctx.obj({ ...common, Name: 'Comment', C: [1,.8,.15],
        Contents: PDFHexString.fromText(mark.text ?? ''), Open: false })));
      continue;
    }
    const highlight = mark.kind === 'Highlight';
    const color = highlight ? [1,.82,0] : [.86,.12,.2];
    const pen = Math.min(1.6 / unit, w/2, h/2);
    const baseline = mark.kind === 'Underline' ? b + pen / 2 : (b + t) / 2;
    const local = (u: number) => {
      const pos = point(u, baseline);
      return [pos[0]-x, pos[1]-y];
    };
    const path = highlight ? [0,0,w,h,'re','f'] : mark.kind === 'Square'
      ? [pen/2,pen/2,w-pen,h-pen,'re','S'] : [...local(l),'m',...local(r),'l','S'];
    const operators = ['q','/GS','gs',...color,highlight ? 'rg' : 'RG',pen,'w',...path,'Q']
      .map(op => typeof op === 'number' ? op.toFixed(4) : op).join(' ');
    const appearance = ctx.flateStream(operators, {
      Type: 'XObject', Subtype: 'Form', BBox: [0,0,w,h],
      Resources: { ExtGState: { GS: { Type: 'ExtGState', ca: highlight ? .48 : 1, BM: highlight ? 'Multiply' : 'Normal' } } },
    });
    const annot = ctx.obj({ ...common, C: color, AP: { N: ctx.register(appearance) },
      ...(mark.kind === 'Square' ? { BS: { W: pen } } : { QuadPoints: quad.flat() }) });
    page.node.addAnnot(ctx.register(annot));
  }
  return (await doc.save({ updateFieldAppearances: false })).buffer as ArrayBuffer;
}
