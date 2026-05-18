# Distributed Store Management System (TP3) - Microservices Architecture

## 👤 Project Authors
*   **Achref Allegui** - *API Gateway, Product Service, REST APIs, JWT Security, Web Dashboard*
*   **[Binôme Name]** - *Order Service, Notification Service, GraphQL, Kafka, RxDB*

---

## 🏗️ 1. Project Description
This project implements a robust distributed store management system built on a **Node.js** microservices architecture. It consists of 4 independent microservices communicating using synchronous (**gRPC**) and asynchronous event-driven (**Kafka**) patterns, with a hybrid SQL/NoSQL database strategy (**SQLite** & **RxDB**).

---

## 🔌 2. Architecture Overview
The system follows a modern decoupled architectural pattern:
- **API Gateway (Port 3000)**: Entry point exposing REST & GraphQL. Includes **JWT Authentication** and acts as a router/client proxy using gRPC.
- **Product Service (Port 50051)**: Manages product catalog via gRPC using a dedicated **SQLite** database.
- **Order Service (Port 50052)**: Manages sales orders via gRPC, stores transactions in **SQLite**, and publishes events to a Kafka broker.
- **Notification Service**: Background worker that consumes Kafka events and writes notification logs to **RxDB (NoSQL)**.

```mermaid
graph TD
    User((User)) -->|REST/GraphQL| Gateway[API Gateway]
    Gateway -->|JWT Auth| Gateway
    Gateway -->|gRPC| ProductService[Product Service]
    Gateway -->|gRPC| OrderService[Order Service]
    OrderService -->|Events| Kafka[Kafka Broker]
    Kafka -->|Consume| NotificationService[Notification Service]
    ProductService --> DB1[(SQLite)]
    OrderService --> DB2[(SQLite)]
    NotificationService --> DB3[(RxDB/NoSQL)]
```

---

## 💻 3. Interactive Web Dashboard & Client (Port 3000)
To easily test and demonstrate our application to the jury, we built a beautiful, modern **Web Dashboard (Frontend)** served directly from our API Gateway.
*   **URL**: `http://localhost:3000`
*   **Features**:
    *   Secure **JWT Login** screen (Default Credentials: `admin` / `password`).
    *   View, Create, Edit, and Delete products dynamically via **REST APIs**.
    *   A **"Buy"** button which triggers a **GraphQL Mutation**, executing gRPC order creation, and firing a **Kafka Event** that is captured in real-time by the Notification Service!

---

## 🧪 4. Setup and Run
### Prerequisites
*   Docker Desktop installed and running.
*   Node.js (v18+) installed (optional, for tests).

### How to Run
1.  Clone this repository:
    ```bash
    git clone https://github.com/achrafallagui100-droid/My-Work-microservice-.git
    cd My-Work-microservice-
    ```
2.  Start the entire stack using Docker Compose:
    ```bash
    docker-compose up --build
    ```
3.  *(Optional)* Run the automated E2E system tests in a separate terminal:
    ```bash
    node test-system.js
    ```
4.  Open `http://localhost:3000` in your web browser to enjoy the Web Dashboard!
5.  Open `http://localhost:3000/graphql` to access the interactive Apollo GraphQL Sandbox!

---

## 🧪 5. Postman Test Collection
A ready-to-import Postman test collection with REST, Auth, and GraphQL endpoints, including saved example responses, is available directly at the root of the project:  
📁 **`microservice.postman_collection.json`**

---

## 📡 6. System Communication Specs

### Authentication
*   `POST /auth/login`: Authenticate and get a JWT.
    *   **Body**: `{ "username": "admin", "password": "password" }`

### REST Endpoints (Products)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| **GET** | `/products` | List all products. | No |
| **GET** | `/products?name=...` | Search products by name query. | No |
| **GET** | `/products/:id` | Get a specific product by ID. | No |
| **POST** | `/products` | Create a new product. | **🔒 Yes (JWT)** |
| **PUT** | `/products/:id` | Update an existing product. | **🔒 Yes (JWT)** |
| **DELETE** | `/products/:id` | Remove a product from the catalog. | **🔒 Yes (JWT)** |

### GraphQL Schema
The GraphQL schema is designed for flexible data fetching.
```graphql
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
  orders: [Order]
  product(id: String!): Product
  order(id: String!): Order
}

type Mutation {
  createOrder(product_id: String!, quantity: Int!, customer_name: String!): Order
}
```

---

## 📡 7. Service Contracts (.proto)
All gRPC service definitions are mandatory deliverables and are located in the `proto/` directory:
*   `product.proto`: Defines the `ProductService` (CRUD operations).
*   `order.proto`: Defines the `OrderService` (Processing and Listing).
