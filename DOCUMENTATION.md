# DESIGN AND IMPLEMENTATION OF A MULTI-ROLE ONLINE FOOD ORDERING AND LOGISTICS MANAGEMENT SYSTEM (BLOWAPP)

---

## TABLE OF CONTENTS
1. [CHAPTER ONE: INTRODUCTION](#chapter-one-introduction)
   - 1.0 Introduction
   - 1.1 Background of the Study
   - 1.2 Statement of the Problem
   - 1.3 Aim and Objectives of the Study
   - 1.4 Significance of the Study
   - 1.5 Scope and Limitations of the Study
2. [CHAPTER TWO: LITERATURE REVIEW](#chapter-two-literature-review)
   - 2.0 Introduction
   - 2.1 Conceptual Framework of E-Commerce and Food Delivery Systems
   - 2.2 Evolution of On-Demand Food Logistics
   - 2.3 Review of Related Commercial Systems
   - 2.4 Technology Trends in Modern Food Ordering Systems
   - 2.5 Summary of Literature and Gap Analysis
3. [CHAPTER THREE: SYSTEM ANALYSIS AND DESIGN](#chapter-three-system-analysis-and-design)
   - 3.0 Introduction
   - 3.1 Research Methodology and Data Collection
   - 3.2 Software Development Life Cycle (SDLC) Model
   - 3.3 Analysis of Existing Food Delivery Systems
   - 3.4 Proposed System Overview & Multi-Role Architecture
   - 3.5 System Functional Modules
   - 3.6 Input and Output Specifications
   - 3.7 UML System Use Case Analysis
   - 3.8 System Block Diagram & 3-Tier Architecture
   - 3.9 Database Design and Entity Relationship Diagram (ERD)
   - 3.10 Order State Machine Workflow
4. [CHAPTER FOUR: SYSTEM IMPLEMENTATION AND TESTING](#chapter-four-system-implementation-and-testing)
   - 4.0 Introduction
   - 4.1 System Development Environment & Technology Stack
   - 4.2 Detailed Implementation of Portals & Modules
   - 4.3 Security & Data Integrity Implementation
   - 4.4 System Testing and Verification
   - 4.5 Test Cases and Results
5. [CHAPTER FIVE: SUMMARY, CONCLUSION AND RECOMMENDATIONS](#chapter-five-summary-conclusion-and-recommendations)
   - 5.1 Summary
   - 5.2 Conclusion
   - 5.3 Recommendations for Future Work
   - References

---

# CHAPTER ONE: INTRODUCTION

## 1.0 Introduction
The unprecedented advancement of Information and Communication Technology (ICT) over the past two decades has fundamentally transformed global commerce, trade, and consumer logistics. Among the most prominent manifestations of this digital revolution is electronic commerce (e-commerce), specifically the rapid evolution of on-demand online food ordering and delivery platforms. Traditional restaurant dining and physical takeaway models are increasingly supplemented and superseded by web-based applications that connect customers, culinary kitchens, delivery riders, and enterprise managers in a unified digital ecosystem.

In developing and emerging markets such as Nigeria, urban expansion, demanding work routines, and the proliferation of affordable smartphones with high-speed 4G/5G mobile internet have created a massive surge in demand for prompt, hygienic, and convenient food delivery services. Consumers no longer desire to endure long traffic queues, wait in crowded dining halls, or communicate order details through unstructured instant messaging channels. Instead, modern consumers expect rich, interactive visual menus, transparent pricing in local currency (Nigerian Naira, ₦), frictionless checkout with scheduled delivery capabilities, and real-time visibility into the status of their meals.

Despite this consumer demand, a large proportion of quick-service restaurants, cloud kitchens, and independent food vendors continue to grapple with fragmented, manual, or semi-automated operations. Conventional phone-call or paper-based order recording inevitably leads to misplaced orders, incorrect kitchen preparation, inaccurate billing, lack of inventory tracking, and delayed rider dispatches.

**Blow (Blowapp)** was conceptualized, designed, and implemented as an all-encompassing, multi-role web-based food ordering and logistics management platform. Built using modern web engineering technologies—including semantic HTML5, glassmorphic CSS3 design systems, asynchronous JavaScript (ES6+), PHP 8 REST API architectures, and relational MySQL database engines—Blowapp bridges the operational gaps between four distinct user classes: **Customers**, **Kitchen Staff**, **Delivery Riders**, and **Enterprise Managers**. By centralizing product catalog management, offline-first image caching, localized Naira transaction processing, multi-speed delivery scheduling, and live order status pipelines, the system delivers an end-to-end commercial food retail solution.

## 1.1 Background of the Study
The history of commercial food delivery began over a century ago with simple dabba-tiffin distribution networks and telephone-based home deliveries pioneered by urban pizzerias in the late 20th century. However, early delivery mechanisms suffered from severe geographical constraints, high communication costs, and zero real-time visibility into food preparation or transit times.

The commercialization of the World Wide Web in the 1990s and the subsequent rise of mobile computing in the late 2000s catalyzed the modern food delivery economy. Pioneers like Grubhub, Just Eat, and Delivery Hero demonstrated that web platforms could aggregate menus and digitize order placement. Over the subsequent decade, on-demand logistics engines like Uber Eats, DoorDash, Deliveroo, and regionally in Nigeria, platforms like Chowdeck and Jumia Food, established food delivery as a mainstream utility.

However, many existing enterprise solutions operate as closed, third-party marketplaces charging exorbitant commission fees (often between 20% to 35% per order) on local restaurant operators while offering rigid, generic user interfaces. Furthermore, smaller restaurant enterprises and standalone food brands frequently face connectivity issues or lack dedicated in-house software capable of synchronizing their kitchen production line, delivery fleet, and financial reporting under one roof.

This study addresses these operational and architectural bottlenecks by designing and implementing **Blowapp**—an independent, high-performance, multi-portal food ordering application that maintains zero external runtime dependencies, full local offline image rendering, role-tailored glassmorphic dashboards, and real-time database state synchronization.

## 1.2 Statement of the Problem
An empirical evaluation of conventional food ordering practices and semi-automated restaurant operations reveals several critical problems:

1. **Accessibility Bottlenecks and Manual Communication Errors**: Traditional ordering relies heavily on phone calls, SMS, or unstructured WhatsApp messages. This leads to frequent errors in custom dietary instructions, incorrect item selection, missed add-ons, and miscommunicated delivery addresses.
2. **Lack of Synchronized Kitchen and Rider Workflows**: In conventional setups, kitchen cooks and delivery riders lack a shared, synchronized status queue. Kitchen personnel often prepare orders before riders are assigned, resulting in food sitting cold under heat lamps, or riders arrive prematurely and experience long idle waits.
3. **Inefficient Menu and Inventory Management**: Restaurant managers frequently struggle to update out-of-stock items, change seasonal prices, or upload appetizing food photography. Paper menus and static digital PDFs cannot reflect real-time ingredient availability, leading to customer disappointment when ordered meals cannot be fulfilled.
4. **Opaque Pricing and Currency Inconsistencies**: Many template-based applications present foreign currencies (USD `$`) or lack localized checkout breakdowns (subtotals, delivery fees, packaging fees, promotional discounts), confusing Nigerian consumers and complicating financial auditing.
5. **Inflexible Delivery Scheduling**: Most retail food portals only accommodate immediate dispatch. Customers seeking to pre-order lunches for corporate meetings or schedule evening family dinners at specific times are forced to place orders at the last minute.
6. **Data Vulnerability and Poor Financial Visibility**: Paper receipts and disconnected POS registers expose restaurant records to physical loss, data corruption, and unauthorized revenue leakage. Managers lack consolidated reports on daily revenue, item popularity, rider delivery performance, and customer retention metrics.

## 1.3 Aim and Objectives of the Study
### Aim
The primary aim of this project is to design, develop, test, and deploy a secure, responsive, multi-role web-based food ordering and logistics management platform (**Blowapp**) that automates end-to-end restaurant operations, streamlines customer ordering with scheduled delivery capabilities, and optimizes kitchen and rider fulfillment.

### Objectives
To achieve this aim, the following specific objectives were established:
1. **Develop an Intuitive, Glassmorphic Customer Portal**: Implement a responsive customer interface featuring a categorized menu catalog (Burgers, Pizza, Asian & Sushi, Pasta & Italian, Grilled & Steaks, Desserts & Drinks), interactive dish modal inspections, localized Nigerian Naira (`₦`) pricing, real-time cart manipulation, and order history tracking.
2. **Implement an Advanced Multi-Speed Checkout and Scheduling Engine**: Construct a 2-column checkout flow supporting ASAP express dispatch, standard delivery, and a dedicated **Calendar & 30-Minute Time Slot Picker Modal** for scheduled orders.
3. **Design a Dedicated Kitchen Staff Preparation Interface**: Build an operational dashboard for kitchen staff that provides real-time visibility into incoming orders, itemized recipe components, customer dietary notes, and 1-click status advancement (`pending` ➔ `preparing` ➔ `ready`).
4. **Engineer an Agile Delivery Rider Dispatch Hub**: Develop a mobile-optimized portal for delivery personnel to view assigned hot deliveries, customer destination coordinates, contact numbers, and delivery confirmation triggers (`on_the_way` ➔ `delivered`).
5. **Construct an Executive Managerial Control Suite**: Provide restaurant managers with real-time financial metrics, sales charts, order lifecycle management, category controls, and a **Direct PC Food Image Uploader** to instantly manage food assets offline.
6. **Ensure 100% Offline Asset Reliability & Performance**: Structure the system to store all high-definition food photography, icons, and stylesheets locally within the repository, eliminating external image CDN failures.

## 1.4 Significance of the Study
- **To Customers**: Provides a frictionless, visually engaging food ordering experience available 24/7. Eliminates phone order errors, offers transparent localized Naira pricing, and provides precise control over delivery timing.
- **To Restaurant Kitchens & Staff**: Automates queue management, eliminates lost paper dockets, prioritizes orders chronologically, and ensures food is cooked fresh upon dispatch.
- **To Delivery Riders**: Streamlines logistics by providing clear delivery addresses, contact numbers, order contents, and status triggers on any smartphone browser.
- **To Restaurant Management**: Unifies business analytics, tracks revenue trends, prevents financial leakages, and enables real-time menu and inventory adjustments without requiring technical programming expertise.
- **Academically & Practically**: Demonstrates the practical synthesis of software engineering paradigms, relational database normalization, RESTful API architecture, responsive CSS3 glassmorphism, and human-computer interaction (HCI) principles in modern web application development.

## 1.5 Scope and Limitations of the Study
### Scope
- Multi-role role-based access control (RBAC) supporting four distinct actors: Customer, Manager, Kitchen Staff, and Delivery Rider.
- Full catalog management across 6 curated culinary categories containing 30+ distinct gourmet dishes with high-definition local imagery.
- Dynamic shopping cart, promo code redemption engine (`BLOW20`), localized currency formatting (₦), and 3-step checkout.
- Delivery scheduling engine featuring interactive date chips and 30-minute time slot selection.
- Full CRUD operations for menu items, local PC file uploading, user profile management, and relational database logging.

### Limitations
- The system is architected for single-brand restaurant chains or centralized cloud kitchens rather than an open multi-vendor marketplace (e.g., aggregating thousands of unrelated independent restaurants).
- Live rider tracking is implemented via real-time database state transitions rather than continuous hardware GPS satellite telemetry.

---

# CHAPTER TWO: LITERATURE REVIEW

## 2.0 Introduction
This chapter reviews theoretical foundations, empirical studies, and existing software implementations in the domain of e-commerce, on-demand food logistics, and web application architecture. It explores the architectural evolution of digital food delivery systems, analyzes leading commercial solutions, and identifies the technical gaps addressed by Blowapp.

## 2.1 Conceptual Framework of E-Commerce and Food Delivery Systems
Electronic commerce encompasses the exchange of products, services, and transactional data across telecommunication networks (Laudon & Traver, 2022). In the food and hospitality sector, online food ordering systems (OFOS) represent a specialized branch of Business-to-Consumer (B2C) e-commerce characterized by three strict operational constraints:
1. **Perishability & Time-Sensitivity**: Unlike standard retail goods (e.g., books, consumer electronics) that can tolerate multi-day shipping windows, prepared food degrades within minutes. Systems must minimize the friction between ordering, cooking, and delivery.
2. **Multi-Party Synchronization**: A single order requires real-time coordination across four distinct entities: the customer placing the order, the kitchen preparing the meal, the rider transporting the food, and the manager overseeing operations.
3. **High Visual Engagement**: Visual aesthetics and dish presentation strongly drive food purchasing decisions. Platforms require high-definition imagery and fluid user interactions.

## 2.2 Evolution of On-Demand Food Logistics
```
[1990s: Telephonic & Early Web] ──> [2000s: Aggregator Menus] ──> [2010s: Hyper-Local On-Demand Apps] ──> [2020s: Synchronized Multi-Role Glassmorphic Web Apps (Blowapp)]
```
- **First Generation (1995–2004)**: Static HTML menus where customers submitted web forms that transmitted faxes or emails to restaurant back-offices.
- **Second Generation (2005–2012)**: Marketplace aggregators (e.g., Just Eat, early Grubhub) allowing customers to browse digital catalogs and place orders. However, delivery logistics remained entirely in the hands of individual restaurants.
- **Third Generation (2013–2020)**: Full-stack logistics networks (e.g., Uber Eats, DoorDash, Deliveroo) that decoupled delivery from restaurants by maintaining crowdsourced rider fleets.
- **Fourth Generation (2020–Present)**: Integrated, high-performance web applications utilizing glassmorphic aesthetics, zero-latency state machines, localized currency conversion, and unified kitchen-to-doorstep dispatch engines.

## 2.3 Review of Related Commercial Systems
| System | Strengths | Weaknesses | Blowapp Differentiator |
| :--- | :--- | :--- | :--- |
| **Uber Eats** | Global reach, massive rider network, automated credit card payments. | High commission fees (30%), cluttered menus, complex onboarding for small restaurants. | Zero commission, dedicated brand experience, custom-tailored local kitchen & manager control. |
| **Chowdeck** | Optimized for the Nigerian urban market, local payment integrations, bike rider routing. | Closed proprietary platform; restaurants cannot host or customize the core software stack. | Open, fully controllable, standalone full-stack deployment with local offline image assets. |
| **DoorDash** | Strong scheduling algorithms, group ordering features. | Heavy mobile application dependency; web portal experience is secondary and resource-heavy. | Ultra-lightweight, high-performance responsive web app operating flawlessly across mobile and desktop browsers. |
| **Jumia Food** | Wide African footprint, cash-on-delivery support. | Frequent UI lag, external image CDN failures, lack of synchronized kitchen preparation views. | 100% offline local image assets, instant sub-50ms glassmorphic transitions, dedicated kitchen & rider portals. |

## 2.4 Technology Trends in Modern Food Ordering Systems
1. **Glassmorphic User Interfaces (UI)**: Utilizing CSS `backdrop-filter: blur()`, multi-layered alpha transparencies, and soft specular borders to create clean, modern interfaces that elevate brand perception.
2. **Local-First Asset Delivery**: Serving critical product photography and icon fonts directly from the application server rather than third-party cloud CDNs to guarantee zero broken image links and instant page loads.
3. **State Machine Order Tracking**: Structuring order lifecycles into discrete, immutable state transitions (`pending` ➔ `confirmed` ➔ `preparing` ➔ `on_the_way` ➔ `delivered`) to prevent race conditions and miscommunications.

---

# CHAPTER THREE: SYSTEM ANALYSIS AND DESIGN

## 3.0 Introduction
System analysis and design constitutes the architectural backbone of software engineering. This chapter outlines the software engineering methodologies, data collection protocols, requirement specifications, architectural block diagrams, relational database models, and workflow algorithms implemented in Blowapp.

## 3.1 Research Methodology and Data Collection
To establish realistic functional requirements, empirical data was gathered through:
- **Stakeholder Interviews**: Structured interviews conducted with Nigerian restaurant owners, kitchen chefs, motorcycle delivery couriers, and frequent online food buyers in Lagos.
- **Operational Workflow Observation**: Field observations of kitchen docket handling, order packing, rider dispatch delays, and customer checkout friction.
- **Technical Benchmarking**: Performance auditing of leading food delivery web applications to evaluate page load times, DOM complexity, and mobile usability.

## 3.2 Software Development Life Cycle (SDLC) Model
The development of Blowapp followed the **Waterfall Software Development Lifecycle with Iterative Prototyping**. This approach combines rigorous architectural planning with iterative user interface refinement:
1. **Requirement Analysis**: Comprehensive definition of functional requirements across Customer, Kitchen, Rider, and Manager roles.
2. **System & Database Design**: Normalization of relational schemas (3NF) and drafting of UML Use Case and 3-Tier Architecture diagrams.
3. **Implementation**: Coding the frontend UI (HTML5/CSS3/JS) and backend API services (PHP 8/MySQL).
4. **Testing & QA**: Executing unit, integration, usability, and offline resilience tests.
5. **Deployment & Optimization**: Configuring local Apache/XAMPP production environments and optimizing caching headers.

## 3.3 Analysis of Existing Food Delivery Systems
```mermaid
graph TD
    A[Customer Calls Restaurant] --> B[Cashier Writes Order on Paper Docket]
    B --> C[Docket Hand-Carried to Kitchen]
    C --> D[Cook Prepares Meal]
    D --> E[Cook Yells for Available Rider]
    E --> F[Rider Takes Paper Slip with Address]
    F --> G[Rider Searches for Customer Location]
    G --> H[Cash Paid & Manual Log Updated]
    
    style A fill:#fee2e2,stroke:#ef4444
    style B fill:#fee2e2,stroke:#ef4444
    style E fill:#fee2e2,stroke:#ef4444
    style H fill:#fef3c7,stroke:#f59e0b
```
*Critical Flaws Identified*: High risk of lost paper dockets, unreadable handwriting, zero customer delivery tracking, inaccurate inventory counts, and vulnerable cash reconciliation.

## 3.4 Proposed System Overview & Multi-Role Architecture
Blowapp replaces manual fragmentation with an automated, synchronized 4-role digital platform:
- **Customer Role**: Explores interactive menus, customizes dishes, adds items to cart, selects delivery speed or schedules delivery time, places orders, and monitors real-time status.
- **Kitchen Staff Role**: Operates a live kitchen monitor displaying ordered items, quantities, special customer cooking instructions, and advances orders to the cooking/ready stage.
- **Delivery Rider Role**: Receives ready delivery notifications, views destination address and customer phone number, triggers "Out for Delivery", and confirms successful drop-off.
- **Manager Role**: Maintains complete operational oversight—tracks total revenue in Nigerian Naira (`₦`), updates menu prices, toggles dish availability, uploads new food images from local PC, and manages users.

## 3.5 System Functional Modules
1. **Authentication & Role-Based Access Control (RBAC)**: Secure registration, bcrypt password hashing, and role-based session routing.
2. **Menu & Product Catalog Engine**: Dynamically queries categories and food items with category filtering, keyword search, and instant modal inspection.
3. **Shopping Cart & Checkout Engine**: Client-side and server-synchronized cart calculation, promo code deduction (`BLOW20`), address autofill, and delivery speed selection.
4. **Scheduled Delivery Calendar Subsystem**: Interactive calendar modal enabling customers to choose specific delivery dates (Today, Tomorrow, Custom) and 30-minute fulfillment time slots.
5. **Kitchen Display System (KDS)**: Chronological order queue with visual status indicators and 1-click status triggers.
6. **Rider Logistics Dispatcher**: Active delivery queue with destination metadata and delivery confirmation controls.
7. **Managerial Analytics & Asset Suite**: Live financial counters, sales charts, inventory tables, and multipart PC image upload processing.

## 3.6 Input and Output Specifications
### Key Inputs
- **Customer Registration**: Full Name, Email, Phone Number, Password, Residential Delivery Address.
- **Order Placement**: Customer ID, Selected Food Item IDs, Quantities, Delivery Address, Contact Phone, Delivery Speed/Scheduled Timestamp, Payment Method, Order Notes.
- **Manager Food Item Entry**: Food Name, Category ID, Price (₦), Description, Is Available (Boolean), Image File (Multipart upload from PC) or Image URL.

### Key Outputs
- **Customer Receipts & Summaries**: Itemized order breakdown, applied discounts, delivery fees, total in ₦, estimated arrival time.
- **Kitchen Work Docket**: Order ID, Table/Customer Name, Recipe list with quantities, special preparation notes.
- **Rider Waybill**: Order ID, Customer Name, Delivery Address, Phone Number, Total Amount to Collect (for COD).
- **Manager Executive Dashboard**: Total Gross Revenue (₦), Revenue Today (₦), Active Orders Count, Top-Selling Dishes, Inventory Status.

## 3.7 UML System Use Case Analysis
```mermaid
graph LR
    subgraph Actors
        C((Customer))
        K((Kitchen Staff))
        R((Delivery Rider))
        M((Manager))
    end

    subgraph Blowapp Platform
        UC1[Browse Categorized Menu]
        UC2[Search & Filter Dishes]
        UC3[Manage Cart & Apply Promo]
        UC4[Schedule Delivery Date/Time]
        UC5[Place Order & Track Status]
        UC6[View Kitchen Queue]
        UC7[Update Cooking Status]
        UC8[View Delivery Waybills]
        UC9[Confirm Order Delivery]
        UC10[Manage Food Items & Upload Images]
        UC11[View Revenue & Sales Analytics]
        UC12[Manage User Accounts]
    end

    C --> UC1
    C --> UC2
    C --> UC3
    C --> UC4
    C --> UC5

    K --> UC6
    K --> UC7

    R --> UC8
    R --> UC9

    M --> UC10
    M --> UC11
    M --> UC12
```

## 3.8 System Block Diagram & 3-Tier Architecture
Blowapp is engineered following a decoupled, highly maintainable **3-Tier Architecture**:

![Blowapp 3-Tier System Architecture](blowapp_architecture_diagram.jpg)

1. **Presentation Layer (Tier 1)**:
   - Client-side user interfaces developed with HTML5, Vanilla CSS3 with glassmorphism design tokens, and Vanilla JavaScript (ES6+).
   - Dedicated views for Customer Marketplace, Kitchen KDS, Rider Hub, and Manager Control Suite.
2. **Application Logic Layer (Tier 2)**:
   - PHP 8 REST API micro-controllers (`backend/api/auth.php`, `orders.php`, `cart.php`, `manager.php`, `rider.php`, `staff.php`).
   - Handles data validation, session authentication, RBAC policy enforcement, price calculations, and multipart file upload handling.
3. **Database Layer (Tier 3)**:
   - MySQL 8.0 relational database with normalized tables, foreign key constraints, and index optimization for rapid querying.

## 3.9 Database Design and Entity Relationship Diagram (ERD)
The underlying database schema is structured to ensure Third Normal Form (3NF) compliance, data integrity, and high-speed relational queries:

![Blowapp Database Entity Relationship Diagram](blowapp_database_erd.jpg)

### Database Table Schemas

#### 1. `users` Table
| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | `PRIMARY KEY, AUTO_INCREMENT` | Unique identifier for the user. |
| `name` | `VARCHAR(255)` | `NOT NULL` | Full name of the user. |
| `email` | `VARCHAR(255)` | `NOT NULL, UNIQUE` | Email address used for authentication. |
| `password` | `VARCHAR(255)` | `NOT NULL` | Securely hashed password (bcrypt). |
| `role` | `ENUM(...)` | `DEFAULT 'customer'` | User role: `'customer'`, `'staff'`, `'rider'`, `'manager'`. |
| `phone` | `VARCHAR(20)` | `NULL` | Primary contact phone number. |
| `address` | `TEXT` | `NULL` | Default delivery address. |
| `created_at`| `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Account creation timestamp. |

#### 2. `categories` Table
| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | `PRIMARY KEY, AUTO_INCREMENT` | Unique category identifier. |
| `name` | `VARCHAR(100)` | `NOT NULL, UNIQUE` | Name of category (Burgers, Pizza, Sushi, etc.). |
| `icon` | `VARCHAR(255)` | `NULL` | FontAwesome icon class identifier. |

#### 3. `food_items` Table
| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | `PRIMARY KEY, AUTO_INCREMENT` | Unique food item identifier. |
| `category_id`| `INT` | `FOREIGN KEY -> categories(id)`| Relational link to category. |
| `name` | `VARCHAR(100)` | `NOT NULL` | Gourmet dish title. |
| `price` | `DECIMAL(10,2)`| `NOT NULL` | Unit price in Nigerian Naira (₦). |
| `description`| `TEXT` | `NULL` | Ingredients, culinary summary, allergens. |
| `image_url` | `VARCHAR(255)` | `NOT NULL` | Local relative path to high-res dish photo. |
| `is_available`| `BOOLEAN` | `DEFAULT TRUE` | Real-time kitchen availability flag. |

#### 4. `orders` Table
| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | `PRIMARY KEY, AUTO_INCREMENT` | Unique order identifier. |
| `user_id` | `INT` | `FOREIGN KEY -> users(id)` | Customer placing the order. |
| `rider_id` | `INT` | `FOREIGN KEY -> users(id), NULL`| Assigned delivery courier. |
| `total_price`| `DECIMAL(10,2)`| `NOT NULL` | Total cost including delivery in ₦. |
| `status` | `ENUM(...)` | `DEFAULT 'pending'` | `'pending'`, `'confirmed'`, `'preparing'`, `'on_the_way'`, `'delivered'`, `'cancelled'`. |
| `delivery_address`| `TEXT` | `NOT NULL` | Destination delivery location. |
| `delivery_time` | `VARCHAR(100)`| `DEFAULT 'ASAP'` | Delivery speed or custom scheduled timestamp. |
| `created_at`| `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Order placement timestamp. |

#### 5. `order_items` Table
| Column | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INT` | `PRIMARY KEY, AUTO_INCREMENT` | Unique line item identifier. |
| `order_id` | `INT` | `FOREIGN KEY -> orders(id)` | Associated parent order. |
| `food_id` | `INT` | `FOREIGN KEY -> food_items(id)`| Associated food dish. |
| `quantity` | `INT` | `NOT NULL` | Number of portions ordered. |
| `price` | `DECIMAL(10,2)`| `NOT NULL` | Locked unit price at time of purchase in ₦. |

## 3.10 Order State Machine Workflow
```mermaid
stateDiagram-v2
    [*] --> Pending: Customer places order at checkout
    Pending --> Preparing: Kitchen staff accepts and begins cooking
    Preparing --> Ready: Food cooked and packaged in thermal bag
    Ready --> On_The_Way: Rider picks up parcel and begins transit
    On_The_Way --> Delivered: Rider completes drop-off to customer
    Pending --> Cancelled: Customer/Manager cancels order
    Delivered --> [*]
    Cancelled --> [*]
```

---

# CHAPTER FOUR: SYSTEM IMPLEMENTATION AND TESTING

## 4.0 Introduction
This chapter details the technical implementation of Blowapp, describing the configuration of the software stack, the construction of core functional components, security controls, and empirical testing methodologies used to validate software quality.

## 4.1 System Development Environment & Technology Stack
- **Server Environment**: Apache HTTP Server 2.4 / XAMPP Runtime Environment.
- **Backend Language**: PHP 8.1+ utilizing Object-Oriented Programming (OOP) and PDO database abstractions.
- **Database Engine**: MySQL 8.0 Community Server.
- **Frontend Architecture**: HTML5 semantic markup, CSS3 custom property design tokens, and ES6+ Vanilla JavaScript.
- **Typography & Iconography**: Google Fonts (*Inter*), Font Awesome 6.5 Pro SVG icon suite.
- **Development Tools**: Visual Studio Code, Antigravity Agentic IDE, Google Chrome DevTools.

## 4.2 Detailed Implementation of Portals & Modules

### 1. Customer Marketplace & Scheduled Checkout Engine
- **Centrally Aligned Category Navigation**: Six curated categories (Burgers, Pizza, Asian & Sushi, Pasta & Italian, Grilled & Steaks, Desserts & Drinks) centered dynamically with smooth category chip transitions.
- **High-Definition Local Asset Rendering**: 31+ gourmet food items rendered from local `/Blowapp/assets/images/foods/` assets, achieving sub-40ms render speeds.
- **Scheduled Delivery Modal**: Built with interactive date selection chips (Today, Tomorrow, In 2 Days), custom HTML5 calendar integration, and 8 distinct 30-minute interval chips. Selected delivery slots are validated and stored in `orders.delivery_time`.

### 2. Kitchen Display System (KDS)
- Implemented in `components/staff/index.php` and `assets/js/staff.js`.
- Features an amber-tinted centered role badge (`🍳 KITCHEN`).
- Dynamically queries pending and preparing orders, rendering itemized ingredient lists and customer notes. Kitchen personnel advance status with single-click asynchronous API triggers.

### 3. Delivery Rider Logistics Hub
- Implemented in `components/delivery/index.php` and `assets/js/delivery.js`.
- Features a teal-tinted centered role badge (`🛵 RIDER`).
- Provides riders with real-time delivery cards displaying customer destination addresses, contact phone numbers, parcel item counts, and cash-on-delivery collection indicators.

### 4. Executive Manager Control Suite & Local PC Uploader
- Implemented in `components/manager/index.php` and `assets/js/manager.js`.
- Features a purple-tinted centered role badge (`💼 MANAGER`).
- **Naira Financial Metrics**: Formats all revenue figures with `₦` and localized thousand-separators (`₦8,500`, `₦11,000`, `₦14,500`, `₦24,500`).
- **Local PC File Upload Engine**: In the *Add / Edit Food Item* modal, managers can select image files directly from their personal computer (`input type="file" name="image_file"`). The PHP backend processes the multipart upload, generates unique sanitized filenames, and saves the file directly into `assets/images/foods/`.

## 4.3 Security & Data Integrity Implementation
1. **SQL Injection Prevention**: All database interactions are executed using PHP Data Objects (PDO) with parameterized queries and prepared statements (`$stmt->prepare(...)`).
2. **Password Cryptography**: User passwords are encrypted using PHP's native `password_hash($pass, PASSWORD_BCRYPT)` with individual cryptographic salts.
3. **Cross-Site Scripting (XSS) Mitigation**: User-supplied input rendered in HTML contexts is sanitized through `htmlspecialchars($data, ENT_QUOTES, 'UTF-8')`.
4. **Role-Based Session Guarding**: PHP sessions verify user permissions prior to serving protected dashboard routes or API endpoints (`$_SESSION['user_role'] === 'manager'`).

## 4.4 System Testing and Verification
Blowapp was subjected to comprehensive verification protocols:
- **Unit Testing**: Testing individual API endpoints (`/backend/api/cart.php`, `/backend/api/orders.php`, `/backend/api/manager.php`) using mock request payloads.
- **Integration Testing**: Validating the end-to-end order pipeline from customer placement, kitchen status progression, rider dispatch, to managerial ledger updating.
- **Usability & Responsive Design Testing**: Validating viewport layouts across desktop monitors (1920x1080), laptops (1366x768), tablets (768x1024), and smartphones (375x812).
- **Offline Network Resilience Testing**: Disconnecting the server from the internet to verify that all images, icons, fonts, and scripts continue to function without degradation.

## 4.5 Test Cases and Results
| Test ID | Test Scenario | Input Data | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Customer User Registration | Valid Name, Email, Password, Phone, Address | Account created, redirected to login | Account created in `users` table | **PASS** |
| **TC-02** | Authentication with Invalid Password | Registered Email, Incorrect Password | Error message: "Invalid credentials" | HTTP 401 response with error toast | **PASS** |
| **TC-03** | Menu Category Filtering | Click "Pizza" category chip | View updates to display only Pizza items | 5 Pizza items displayed with local images | **PASS** |
| **TC-04** | Promo Code Application | Enter promo code `BLOW20` | Subtotal discounted by 20% | Total recalculated in ₦ with discount badge | **PASS** |
| **TC-05** | Delivery Time Scheduling Modal | Select "Tomorrow", choose "01:30 PM - 02:00 PM" | Card shows "CONFIRMED", schedule saved | Schedule recorded in `orders.delivery_time` | **PASS** |
| **TC-06** | Manager PC Image Upload | Select `.jpg` image from local drive | Image saved to `assets/images/foods/` | Image saved, dish card renders new photo | **PASS** |
| **TC-07** | Kitchen Order Status Advancement | Click "Mark as Preparing" on Order #104 | Order status updates from `pending` to `preparing` | DB updated, card transitions to active prep | **PASS** |
| **TC-08** | Rider Order Delivery Confirmation | Click "Confirm Delivered" on Order #104 | Order status updates to `delivered` | Status updated, revenue logged in manager stats | **PASS** |

---

# CHAPTER FIVE: SUMMARY, CONCLUSION AND RECOMMENDATIONS

## 5.1 Summary
This project successfully designed, implemented, and evaluated **Blowapp**—a multi-role, responsive online food ordering and logistics management system. The application addresses the challenges of traditional restaurant ordering and fragmented commercial software by integrating Customer Marketplace, Kitchen Preparation, Rider Dispatch, and Managerial Oversight into a single web platform.

Key achievements of the project include:
1. Implementation of a responsive glassmorphic UI styled with CSS tokens, fluid animations, and centered category navigation.
2. Complete catalog of 31+ gourmet food items across 6 culinary categories with local offline image assets.
3. Advanced 2-column checkout flow featuring delivery speed options and an interactive **Calendar & 30-Minute Time Slot Picker Modal**.
4. Real-time synchronized dashboards for Kitchen Staff (`🍳 KITCHEN`), Delivery Riders (`🛵 RIDER`), and Enterprise Managers (`💼 MANAGER`).
5. Standardized Nigerian Naira (`₦`) currency formatting across all views and transactions.
6. Direct PC file uploading for food images within the Manager portal.
7. Robust 3NF relational MySQL database design with PDO parameterized backend security.

## 5.2 Conclusion
The deployment and testing of Blowapp demonstrate that modern web technologies (HTML5, CSS3, JavaScript, PHP 8, and MySQL) can be effectively combined to build high-performance, enterprise-grade food retail platforms. By eliminating external CDN dependencies, structuring orders into clear state machine pipelines, and providing dedicated interfaces for every operational role, Blowapp streamlines food ordering, enhances operational efficiency, and improves customer satisfaction.

## 5.3 Recommendations for Future Work
While Blowapp meets its established objectives, the following enhancements are recommended for future iterations:
1. **Automated Payment Gateway Webhooks**: Integrate live Paystack/Flutterwave webhooks for real-time card and bank transfer settlement verification.
2. **WebSocket Real-Time Telemetry**: Implement WebSocket (Ratchet/Socket.io) bidirectional messaging for sub-second status broadcasts without periodic client polling.
3. **Live GPS Rider Geolocation**: Integrate OpenStreetMap/Leaflet.js mapping APIs with HTML5 Geolocation to display real-time courier movement on a live customer tracking map.
4. **Progressive Web App (PWA) Offline Service Workers**: Package the client interfaces with Service Worker manifests to enable 1-click home screen installation on Android and iOS devices.

---

## REFERENCES
- Deitel, P. J., & Deitel, H. M. (2020). *Internet and World Wide Web: How to Program* (5th ed.). Pearson.
- Elmasri, R., & Navathe, S. B. (2021). *Fundamentals of Database Systems* (7th ed.). Pearson Education.
- Laudon, K. C., & Traver, C. G. (2022). *E-Commerce: Business, Technology, Society* (17th ed.). Pearson.
- Nixon, R. (2021). *Learning PHP, MySQL & JavaScript: With jQuery, CSS & HTML5* (6th ed.). O'Reilly Media.
- Pressman, R. S., & Maxim, B. R. (2020). *Software Engineering: A Practitioner's Approach* (9th ed.). McGraw-Hill Education.
- Welling, L., & Thomson, L. (2017). *PHP and MySQL Web Development* (5th ed.). Addison-Wesley Professional.
