// Regression test for the stock V2.4 build against the printable project.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { strFromU8, unzipSync } from 'fflate';
import Manifold from 'manifold-3d';

const kernel = await Manifold();
kernel.setup();

function open(path) {
  const files = unzipSync(readFileSync(path));
  const read = name => strFromU8(files[name]);
  const config = read('Metadata/model_settings.config');
  assert.equal(config.match(/<plate>/g)?.length, 1);
  assert.equal(config.match(/<model_instance>/g)?.length, 2);
  const items = [...read('3D/3dmodel.model').matchAll(/<item .*?transform="([^"]+)" printable="1"/g)];
  assert.equal(items.length, 2);
  const parts = items.map((item, index) => {
    const matrix = item[1].split(' ').map(Number);
    assert.deepEqual(matrix.slice(0, 9), [1,0,0,0,1,0,0,0,1]);
    const mesh = read(`3D/Objects/object_${index + 1}.model`);
    const vertices = [...mesh.matchAll(/<vertex x="([^"]+)" y="([^"]+)" z="([^"]+)"/g)];
    const triangles = [...mesh.matchAll(/<triangle v1="(\d+)" v2="(\d+)" v3="(\d+)"/g)];
    const solid = new kernel.Manifold(new kernel.Mesh({
      numProp: 3,
      vertProperties: Float32Array.from(vertices.flatMap(v => v.slice(1).map(Number))),
      triVerts: Uint32Array.from(triangles.flatMap(t => t.slice(1).map(Number)))
    }));
    assert(solid.volume() > 0 && solid.decompose().length === 1);
    const offset = matrix.slice(9);
    assert(Math.abs(solid.boundingBox().min[2] + offset[2]) < 0.0001);
    return { solid, offset };
  });
  return { parts, profile: JSON.parse(read('Metadata/project_settings.config')) };
}

const name = 'Alpha-Slim-V2.4-A1-mini.3mf';
const reference = open(name);
const rebuilt = open('dist/' + name);
assert.deepEqual(rebuilt.profile, reference.profile);
for (const [i, label] of ['Tray', 'Lid'].entries()) {
  const a = reference.parts[i], b = rebuilt.parts[i];
  assert(a.offset.every((n, axis) => Math.abs(n - b.offset[axis]) < 0.0001));
  // Studio serialises vertices at a different precision. Compare solids.
  const delta = a.solid.subtract(b.solid).volume() + b.solid.subtract(a.solid).volume();
  console.log(label, 'symmetric difference', delta, 'mm³');
  assert(delta < 0.005);
}
