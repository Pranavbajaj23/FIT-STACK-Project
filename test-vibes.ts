import { generateNewVibes } from './src/lib/generateNewVibes.ts';
async function test() {
  const result = await generateNewVibes();
  console.log(result);
}
test();
