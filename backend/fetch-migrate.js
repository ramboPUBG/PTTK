async function test() {
  const res = await fetch('http://localhost:3001/api/migrate');
  const data = await res.json();
  console.log(JSON.stringify(data, null, 2));
}
test();
