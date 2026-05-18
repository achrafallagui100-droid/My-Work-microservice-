const express = require('express');
const { ApolloServer, gql } = require('apollo-server-express');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const JWT_SECRET = 'your-super-secret-key'; // In production, use env variable

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, 'public')));

// gRPC Clients Setup
const PRODUCT_PROTO_PATH = path.resolve(__dirname, '../proto/product.proto');
const ORDER_PROTO_PATH = path.resolve(__dirname, '../proto/order.proto');

const productDefinition = protoLoader.loadSync(PRODUCT_PROTO_PATH, { keepCase: true, longs: String, enums: String, defaults: true, oneofs: true });
const orderDefinition = protoLoader.loadSync(ORDER_PROTO_PATH, { keepCase: true, longs: String, enums: String, defaults: true, oneofs: true });

const productProto = grpc.loadPackageDefinition(productDefinition).product;
const orderProto = grpc.loadPackageDefinition(orderDefinition).order;

const productClient = new productProto.ProductService(process.env.PRODUCT_SERVICE_URL || 'localhost:50051', grpc.credentials.createInsecure());
const orderClient = new orderProto.OrderService(process.env.ORDER_SERVICE_URL || 'localhost:50052', grpc.credentials.createInsecure());



// --- Authentication Middleware ---
const authMiddleware = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).send({ message: 'No token provided' });

  jwt.verify(token.replace('Bearer ', ''), JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).send({ message: 'Failed to authenticate token' });
    req.userId = decoded.id;
    next();
  });
};

// --- Login Route ---
app.post('/auth/login', express.json(), (req, res) => {
  const { username, password } = req.body;
  // Simple mock authentication
  if (username === 'admin' && password === 'password') {
    const token = jwt.sign({ id: 'admin-id' }, JWT_SECRET, { expiresIn: '1h' });
    return res.json({ token });
  }
  res.status(401).send({ message: 'Invalid credentials' });
});

// --- REST Endpoints (Products) ---
app.get('/products', (req, res) => {
  const { name } = req.query;
  if (name) {
    productClient.searchProducts({ query: name }, (err, response) => {
      if (err) return res.status(500).send(err);
      res.json(response.products);
    });
  } else {
    productClient.listProducts({}, (err, response) => {
      if (err) return res.status(500).send(err);
      res.json(response.products);
    });
  }
});

app.post('/products', express.json(), (req, res) => {
  const { name, price, description } = req.body;
  productClient.createProduct({ name, price, description }, (err, response) => {
    if (err) return res.status(500).send(err);
    res.json(response);
  });
});

app.get('/products/:id', (req, res) => {
  productClient.getProduct({ id: req.params.id }, (err, response) => {
    if (err) return res.status(500).send(err);
    res.json(response);
  });
});

app.put('/products/:id', express.json(), (req, res) => {
  const { name, price, description } = req.body;
  productClient.updateProduct({ id: req.params.id, name, price, description }, (err, response) => {
    if (err) return res.status(500).send(err);
    res.json(response);
  });
});

app.delete('/products/:id', (req, res) => {
  productClient.deleteProduct({ id: req.params.id }, (err, response) => {
    if (err) return res.status(500).send(err);
    res.json(response);
  });
});

// --- GraphQL (Orders & Products) ---
const typeDefs = gql`
  type Product {
    id: String
    name: String
    price: Float
    description: String
  }

  type Order {
    id: String
    product_id: String
    quantity: Int
    customer_name: String
    status: String
  }

  type Query {
    products: [Product]
    product(id: String!): Product
    orders: [Order]
    order(id: String!): Order
  }

  type Mutation {
    createOrder(product_id: String!, quantity: Int!, customer_name: String!): Order
  }
`;

const resolvers = {
  Query: {
    products: () => {
      return new Promise((resolve, reject) => {
        productClient.listProducts({}, (err, response) => {
          if (err) reject(err);
          else resolve(response.products);
        });
      });
    },
    product: (_, { id }) => {
      return new Promise((resolve, reject) => {
        productClient.getProduct({ id }, (err, response) => {
          if (err) reject(err);
          else resolve(response);
        });
      });
    },
    orders: () => {
      return new Promise((resolve, reject) => {
        orderClient.listOrders({}, (err, response) => {
          if (err) reject(err);
          else resolve(response.orders);
        });
      });
    },
    order: (_, { id }) => {
      return new Promise((resolve, reject) => {
        orderClient.getOrder({ id }, (err, response) => {
          if (err) reject(err);
          else resolve(response);
        });
      });
    },
  },
  Mutation: {
    createOrder: (_, { product_id, quantity, customer_name }) => {
      return new Promise((resolve, reject) => {
        orderClient.createOrder({ product_id, quantity, customer_name }, (err, response) => {
          if (err) reject(err);
          else resolve(response);
        });
      });
    },
  },
};

const server = new ApolloServer({ 
  typeDefs, 
  resolvers,
  context: ({ req }) => {
    // Optional: Protect GraphQL mutations with the same logic
    return { req };
  }
});

async function startServer() {
  await server.start();
  server.applyMiddleware({ app });

  const PORT = 3000;
  app.listen(PORT, () => {
    console.log(`API Gateway running at http://localhost:${PORT}`);
    console.log(`GraphQL endpoint: http://localhost:${PORT}${server.graphqlPath}`);
  });
}

startServer();
