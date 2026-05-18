const axios = require('axios');

async function waitForSystem(url, retries = 30, interval = 2000) {
  console.log(`🔍 Waiting for system at ${url}...`);
  for (let i = 0; i < retries; i++) {
    try {
      await axios.get(url);
      console.log('✅ System is UP and ready!\n');
      return true;
    } catch (error) {
      process.stdout.write('.');
      await new Promise(resolve => setTimeout(resolve, interval));
    }
  }
  throw new Error(`\n❌ System failed to become ready at ${url} after ${retries} attempts.`);
}

async function testSystem() {
  console.log('🚀 Starting Enhanced Microservices System Test...\n');

  try {
    // 0. Wait for API Gateway to be ready
    await waitForSystem('http://localhost:3000/products');

    // 1. Test Authentication
    console.log('--- Testing Authentication ---');
    const loginRes = await axios.post('http://localhost:3000/auth/login', {
      username: 'admin',
      password: 'password'
    });
    const token = loginRes.data.token;
    console.log('✅ Logged in successfully. Token acquired.\n');

    const authHeader = { headers: { Authorization: `Bearer ${token}` } };

    // 2. Test REST - Create Product (Protected)
    console.log('--- Testing REST (POST, PUT, DELETE, SEARCH) ---');
    const newProduct = {
      name: "Mechanical Keyboard",
      price: 129.99,
      description: "RGB Backlit mechanical keyboard"
    };
    const productRes = await axios.post('http://localhost:3000/products', newProduct, authHeader);
    const productId = productRes.data.id;
    console.log('✅ Product Created via REST:', productRes.data);

    // 3. Test REST - Update Product
    const updatedProduct = { ...newProduct, price: 119.99 };
    const updateRes = await axios.put(`http://localhost:3000/products/${productId}`, updatedProduct, authHeader);
    console.log('✅ Product Updated via REST:', updateRes.data);

    // 4. Test REST - Search Product
    const searchRes = await axios.get(`http://localhost:3000/products?name=Keyboard`);
    console.log('✅ Product Search successful. Found:', searchRes.data.length, 'items');

    // 5. Test GraphQL - Flexible Queries
    console.log('\n--- Testing GraphQL (Flexible Queries) ---');
    const productsQuery = {
      query: `
        query {
          products {
            name
            price
          }
        }
      `
    };
    const gqlProductsRes = await axios.post('http://localhost:3000/graphql', productsQuery);
    console.log('✅ GraphQL Products List retrieved:', gqlProductsRes.data.data.products.length, 'items');

    // 6. Test GraphQL - Create Order
    const createOrderMutation = {
      query: `
        mutation CreateOrder($productId: String!, $quantity: Int!, $customer: String!) {
          createOrder(product_id: $productId, quantity: $quantity, customer_name: $customer) {
            id
            status
          }
        }
      `,
      variables: {
        productId: productId,
        quantity: 1,
        customer: "Test Runner"
      }
    };
    const orderRes = await axios.post('http://localhost:3000/graphql', createOrderMutation);
    console.log('✅ Order Created via GraphQL:', orderRes.data.data.createOrder);

    // 7. Test GraphQL - List Orders
    const ordersQuery = {
      query: `
        query {
          orders {
            id
            status
            customer_name
          }
        }
      `
    };
    const gqlOrdersRes = await axios.post('http://localhost:3000/graphql', ordersQuery);
    console.log('✅ GraphQL Orders List retrieved:', gqlOrdersRes.data.data.orders.length, 'items');

    console.log('\n✨ Enhanced System Test Completed Successfully!');

  } catch (error) {
    console.error('\n❌ Test Failed:', error.response ? error.response.data : error.message);
  }
}

testSystem();

