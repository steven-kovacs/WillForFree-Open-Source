import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {fileURLToPath} from "node:url";
import {PDFDocument, PDFName, PDFTextField} from "pdf-lib";
import {verifyFormTemplate, unavailableKitFile} from "../public/publisher-forms.js";

const file = new URL("../public/forms/ca-statutory.pdf", import.meta.url);

test("California can be rebuilt offline and a stale or modified template cannot be used", async () => {
  execFileSync(process.execPath, [
    fileURLToPath(new URL("../scripts/build-california.mjs", import.meta.url)), "--check"
  ]);
  const bytes = await readFile(file);
  await verifyFormTemplate("ca-statutory.pdf", bytes);
  bytes[bytes.length - 1] ^= 1;
  await assert.rejects(verifyFormTemplate("ca-statutory.pdf", bytes), {message:unavailableKitFile});
});

test("California has one printable, non-overlapping widget per field and no electronic signature fields", async () => {
  const doc = await PDFDocument.load(await readFile(file));
  assert.equal(doc.getTitle(), "California Statutory Will");
  assert.equal(doc.getCreator(), "WillForFree");
  const pages = doc.getPages();
  assert.equal(pages.length, 6);
  const boxes = pages.map(page => {
    assert.deepEqual(page.getSize(), {width:612, height:792});
    return [];
  });
  const fields = doc.getForm().getFields();
  const names = fields.map(field => field.getName());
  assert.equal(new Set(names).size, 46);
  assert.equal(names.filter(name => name.startsWith("Amount ")).length, 5);
  assert.equal(names.filter(name => name.startsWith("Balance Person")).length, 5);
  assert.deepEqual(names.slice(-10), ["Signature Date", "City where signed", "Witness Date",
    "Witness Year", "Witness 1", "Street Addr", "City, State, and Zip", "Witness 2",
    "Street Addr 2", "City, State, and Zip 2"]);
  for (const field of fields) {
    assert.ok(field instanceof PDFTextField);
    assert.ok(!field.getText());
    const label = field.acroField.dict.lookup(PDFName.of("TU")).decodeText();
    assert.ok(label.trim() && !/recipent/i.test(label), label);
    const widgets = field.acroField.getWidgets();
    assert.equal(widgets.length, 1);
    const [widget] = widgets;
    assert.equal(widget.getFlags() & 7, 4); // Printable, visible, never hidden
    assert.ok(widget.getNormalAppearance());
    const page = pages.findIndex(p => p.ref === widget.P());
    assert.ok(page >= 0);
    const {x,y,width,height} = widget.getRectangle();
    assert.ok(width > 0 && height > 0 && x >= 36 && x + width <= 576 &&
      y >= 30 && y + height <= 762, label);
    for (const rect of boxes[page]) {
      assert.ok(x + width <= rect.x || rect.right <= x || y + height <= rect.y ||
        rect.top <= y, label + " overlaps " + rect.label);
    }
    boxes[page].push({x,y,right:x+width,top:y+height,label});
  }
  assert.deepEqual(boxes.map(list => list.length), [6,9,11,7,5,8]);
});
