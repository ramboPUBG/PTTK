async function testCreateBook() {
  try {
    const loginRes = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: '22130196@st.hcmuaf.edu.vn',
        password: 'password123'
      })
    });
    
    const loginData = await loginRes.json();
    console.log('Login data:', loginData);
    
    // Fallback if data is at root or inside data
    const token = loginData.data ? loginData.data.accessToken : loginData.accessToken;
    
    if (!token) throw new Error("No token found");

    const catsRes = await fetch('http://localhost:3001/api/categories');
    const catsData = await catsRes.json();
    const firstCat = catsData.data[0]._id;

    const createRes = await fetch('http://localhost:3001/api/books', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({
        title: "Test Book with Image " + Date.now(),
        categoryId: firstCat,
        author: "Test Author",
        sellingPrice: 100000,
        condition: "like_new",
        images: [
          { url: "http://example.com/image1.jpg", publicId: "mock1" },
          { url: "http://example.com/image2.jpg", publicId: "mock2" }
        ]
      })
    });
    
    const createData = await createRes.json();
    console.log("Book created images:", JSON.stringify(createData.images, null, 2));
    console.log("Full book:", JSON.stringify(createData, null, 2));
  } catch (err) {
    console.error("Error:", err);
  }
}

testCreateBook();
