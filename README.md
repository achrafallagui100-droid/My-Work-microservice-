# Distributed Store Management System (TP3) - Microservices Architecture

## 👥 1. Work Organization & Team Division of Labor
This project was successfully completed as a collaborative team effort (work in pairs). We structured our division of labor cleanly to implement, integrate, and test all independent components of the microservices system:

*   **Achref Allegui (Student 1)**:
    *   **Architecture & Gateway**: Designed the API Gateway using Express and Apollo Server.
    *   **Authentication & Security**: Implemented JSON Web Token (JWT) secure routes and validation middleware.
    *   **Service & REST**: Developed the `product-service` with CRUD functionalities communicating via gRPC and persistence in SQLite.
    *   **Dashboard & Client**: Developed the custom frontend Web Dashboard served on port `3000`.

*   **Mohamed Taher Ferchichi (Student 2)**:
    *   **Order Management**: Developed the `order-service` managing order states in SQLite and routing via gRPC.
    *   **Asynchronous Messaging (Kafka)**: Established the Kafka broker setup, producing events from the `order-service` to the `order-events` topic.
    *   **Event Logging & NoSQL**: Developed the `notification-service` consuming Kafka messages and recording them in the **RxDB (NoSQL)** database.

---

## 🧪 2. Public Postman Test Collection (REST, GraphQL & gRPC)
To satisfy the testing requirements, a comprehensive, public-ready Postman test collection containing predefined requests and **fully saved real execution responses** is placed directly at the root of the repository:
*   📁 **File**: [microservice.postman_collection.json](./microservice.postman_collection.json)

### Coverage & Capabilities:
1.  **Authentication**: Contains `POST /auth/login` executing with automatic token extraction and storage as collection variables.
2.  **REST APIs (Products)**: Tests listing, searching, creating (with JWT), updating (with JWT), and deleting (with JWT) products.
3.  **GraphQL APIs (Orders & Products)**: Tests queries (`products`, `orders`, `product(id)`) and mutations (`createOrder`) to trigger Kafka event streaming.
4.  **gRPC Calls**: Configured to test `ProductService` (Port `50051`) and `OrderService` (Port `50052`) using native Postman gRPC support and imported `.proto` definitions.

*How to Use:* Simply download or clone this repository, open Postman, click **Import**, select `microservice.postman_collection.json`, and run the requests against `http://localhost:3000` with the system running.

---

## 🔌 3. Architecture Overview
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

## 💻 4. Interactive Web Dashboard & Client (Port 3000)
To easily test and demonstrate our application to the jury, we built a beautiful, modern **Web Dashboard (Frontend)** served directly from our API Gateway.
*   **URL**: `http://localhost:3000`
*   **Features**:
    *   Secure **JWT Login** screen (Default Credentials: `admin` / `password`).
    *   View, Create, Edit, and Delete products dynamically via **REST APIs**.
    *   A **"Buy"** button which triggers a **GraphQL Mutation**, executing gRPC order creation, and firing a **Kafka Event** that is captured in real-time by the Notification Service!

---

## 🧪 5. Setup and Run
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

## 📡 6. Service Contracts (.proto)
All gRPC service definitions are mandatory deliverables and are located in the `proto/` directory:
*   `product.proto`: Defines the `ProductService` (CRUD operations).
*   `order.proto`: Defines the `OrderService` (Processing and Listing).
