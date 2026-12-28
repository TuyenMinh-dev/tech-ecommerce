# BÀI THU HOẠCH SỐ 3: CÁC PHƯƠNG PHÁP PHÂN TÍCH THIẾT KẾ PHẦN MỀM HƯỚNG VI DỊCH VỤ (MICROSERVICES)
## HỌC PHẦN: PHÁT TRIỂN PHẦN MỀM HƯỚNG DỊCH VỤ

---

### THÔNG TIN SINH VIÊN & HỌC PHẦN
- **Sinh viên thực hiện:** **Lê Minh Tuyên**
- **Mã sinh viên:** **2024609044**
- **Lớp / Khóa:** Công nghệ phần mềm 01 - K17 (Đại học Chính quy - Khoa Công nghệ Thông tin)
- **Trường:** Đại học Công nghiệp Hà Nội (HaUI)
- **Giảng viên hướng dẫn:** **ThS. Hà Mạnh Đào**
- **Đề tài bài thu hoạch:** Phân tích, so sánh và hiện thực hóa 5 phương pháp thiết kế phần mềm hướng vi dịch vụ: **DDD, Clean Architecture, Onion Architecture, Hexagonal Architecture và Phương pháp kết hợp** trên hệ thống Thương mại Điện tử Thực tế (Tech-Ecommerce).
- **Thời gian thực hiện:** Tháng 11/2026

---

## MỤC LỤC
- [CHƯƠNG 1: PHƯƠNG PHÁP THIẾT KẾ HƯỚNG MIỀN (DOMAIN-DRIVEN DESIGN - DDD)](#chương-1-phương-pháp-thiết-kế-hướng-miền-domain-driven-design---ddd)
  - [1.1. Giới thiệu tổng quan & Triết lý cốt lõi](#11-giới-thiệu-tổng-quan--triết-lý-cốt-lõi)
  - [1.2. Các khái niệm Strategic DDD (Thiết kế Chiến lược)](#12-các-khái-niệm-strategic-ddd-thiết-kế-chiến-lược)
  - [1.3. Các khái niệm Tactical DDD (Thiết kế Tiểu tiết)](#13-các-khái-niệm-tactical-ddd-thiết-kế-tiểu-tiết)
  - [1.4. Quy trình phân tích thiết kế theo DDD](#14-quy-trình-phân-tích-thiết-kế-theo-ddd)
  - [1.5. Hiện thực hóa dự án mẫu & Mã nguồn minh họa](#15-hiện-thực-hóa-dự-án-mẫu--mã-nguồn-minh-họa)
- [CHƯƠNG 2: KIẾN TRÚC SẠCH (CLEAN ARCHITECTURE)](#chương-2-kiến-trúc-sạch-clean-architecture)
  - [2.1. Giới thiệu & Triết lý của Robert C. Martin](#21-giới-thiệu--triết-lý-của-robert-c-martin)
  - [2.2. Quy tắc phụ thuộc (The Dependency Rule) & 4 vòng tròn đồng tâm](#22-quy-tắc-phụ-thuộc-the-dependency-rule--4-vòng-tròn-đồng-tâm)
  - [2.3. Quy trình phân tích thiết kế theo Clean Architecture](#23-quy-trình-phân-tích-thiết-kế-theo-clean-architecture)
  - [2.4. Cấu trúc mã nguồn Clean Architecture trong dự án](#24-cấu-trúc-mã-nguồn-clean-architecture-trong-dự-án)
- [CHƯƠNG 3: KIẾN TRÚC CỦ HÀNH (ONION ARCHITECTURE)](#chương-3-kiến-trúc-củ-hành-onion-architecture)
  - [3.1. Giới thiệu & Bối cảnh ra đời của Jeffrey Palermo](#31-giới-thiệu--bối-cảnh-ra-đời-của-jeffrey-palermo)
  - [3.2. Cấu trúc các lớp của Onion Architecture](#32-cấu-trúc-các-lớp-của-onion-architecture)
  - [3.3. So sánh chuyên sâu: 3-Tier vs Onion Architecture](#33-so-sánh-chuyên-sâu-3-tier-vs-onion-architecture)
- [CHƯƠNG 4: KIẾN TRÚC LỤC GIÁC (HEXAGONAL ARCHITECTURE - PORTS & ADAPTERS)](#chương-4-kiến-trúc-lục-giác-hexagonal-architecture---ports--adapters)
  - [4.1. Giới thiệu & Triết lý của Alistair Cockburn](#41-giới-thiệu--triết-lý-của-alistair-cockburn)
  - [4.2. Khái niệm Driving (Inbound) và Driven (Outbound)](#42-khái-niệm-driving-inbound-và-driven-outbound)
  - [4.3. Cơ chế "Cắm - Rút" linh hoạt (Pluggability)](#43-cơ-chế-cắm---rút-linh-hoạt-pluggability)
- [CHƯƠNG 5: PHƯƠNG PHÁP THIẾT KẾ KẾT HỢP (HYBRID ARCHITECTURE) VÀ HIỆN THỰC HÓA TECH-ECOMMERCE](#chương-5-phương-pháp-thiết-kế-kết-hợp-hybrid-architecture-in-microservices)
  - [5.1. Lý do tất yếu dẫn đến Phương pháp kết hợp trong Microservices](#51-lý-do-tất-yếu-dẫn-đến-phương-pháp-kết-hợp-trong-microservices)
  - [5.2. Mô hình Kiến trúc Tổng thể Hệ thống Sàn Đồ Công nghệ (Tech Ecommerce)](#52-mô-hình-kiến-trúc-tổng-thể-hệ-thống-sàn-đồ-công-nghệ-tech-ecommerce)
  - [5.3. Cài đặt chi tiết 5 Microservices trong Hệ thống](#53-cài-đặt-chi-tiết-5-microservices-trong-hệ-thống)
  - [5.4. Lưu trữ đa mô hình (Polyglot Persistence: PostgreSQL + MongoDB)](#54-lưu-trữ-đa-mô-hình-polyglot-persistence)
  - [5.5. Cài đặt triển khai tự động DevOps (Docker Compose Orchestration)](#55-cài-đặt-triển-khai-tự-động-devops-docker-compose)
  - [5.6. Kịch bản kiểm thử toàn diện hệ thống (End-to-End Testing)](#56-kịch-bản-kiểm-thử-toàn-diện-hệ-thống-end-to-end-testing)
- [CHƯƠNG 6: BẢNG SO SÁNH TỔNG HỢP & ĐÁNH GIÁ LỰA CHỌN KIẾN TRÚC](#chương-6-bảng-so-sánh-tổng-hợp--đánh-giá-lựa-chọn-kiến-trúc)
- [TÀI LIỆU THAM KHẢO](#tài-liệu-tham-khảo)

---

## CHƯƠNG 1: PHƯƠNG PHÁP THIẾT KẾ HƯỚNG MIỀN (DOMAIN-DRIVEN DESIGN - DDD)

### 1.1. Giới thiệu tổng quan & Triết lý cốt lõi
Domain-Driven Design (DDD) được giới thiệu lần đầu tiên bởi Eric Evans vào năm 2003 trong cuốn sách kinh điển *"Domain-Driven Design: Tackling Complexity in the Heart of Software"*. 

Triết lý cốt lõi của DDD khẳng định: **Trọng tâm của phần mềm không nằm ở công nghệ, framework hay CSDL, mà nằm ở sự thấu hiểu sâu sắc và phản ánh chính xác nghiệp vụ (Domain) mà phần mềm đó phục vụ**. DDD xóa bỏ ranh giới ngăn cách giữa chuyên gia nghiệp vụ (Domain Experts) và kỹ sư phát triển phần mềm (Developers) thông qua một ngôn ngữ chung duy nhất.

### 1.2. Các khái niệm Strategic DDD (Thiết kế Chiến lược)
Strategic DDD giúp định hình bức tranh toàn cảnh, phân rã một hệ thống phần mềm khổng lồ thành các phần nhỏ có ranh giới rõ ràng:

1. **Ubiquitous Language (Ngôn ngữ phổ quát / Ngôn ngữ chung):**
   - Bộ thuật ngữ thống nhất, chuẩn xác được sử dụng xuyên suốt bởi cả chuyên gia kinh doanh, lập trình viên, tài liệu thiết kế và trong chính tên biến, tên hàm, tên class của mã nguồn.
   - *Ví dụ trong Sàn đồ công nghệ:* Dùng chuẩn xác các thuật ngữ: `PriceSnapshot` (Chốt giá bán), `OrderItem` (Dòng linh kiện), `CompatibleSpecs` (Thông số tương thích), `ReserveStock` (Giữ hàng tồn kho).

2. **Domain, Core Domain, Supporting & Generic Subdomain:**
   - **Core Domain:** Trọng tâm tạo nên lợi thế cạnh tranh sống còn của doanh nghiệp (ví dụ: Thuật toán gợi ý cấu hình tương thích linh kiện PC, Quy trình quản lý đơn hàng & chốt giá).
   - **Supporting Subdomain:** Hỗ trợ trực tiếp cho Core Domain nhưng không phải điểm khác biệt độc quyền (ví dụ: Quản lý danh mục linh kiện, Quản lý kho Serial/IMEI bảo hành).
   - **Generic Subdomain:** Nghiệp vụ phổ biến, tiêu chuẩn hóa (ví dụ: Xác thực đăng nhập tài khoản - Auth, Gửi email thông báo - Notification).

3. **Bounded Context (Ngữ cảnh bị giới hạn):**
   - Ranh giới tường minh mà bên trong đó mô hình miền (Domain Model) có ý nghĩa áp dụng nhất quán và chính xác 100%. Cùng một từ ngữ nhưng ở 2 Bounded Context khác nhau có thể mang hai mô hình hoàn toàn khác biệt.
   - *Ví dụ:* Trong `Catalog Bounded Context`, khái niệm `Product` tập trung vào thông số kỹ thuật (Socket AM5, Xung nhịp 4.7GHz, TDP 105W); nhưng trong `Order Bounded Context`, nó chỉ đơn thuần là `OrderItem` với mã ID, tên và đơn giá chốt tại thời điểm mua.

4. **Context Mapping (Bản đồ ngữ cảnh):**
   - Biểu đồ và quy tắc mô tả mối quan hệ tích hợp giữa các Bounded Context:
     - **Shared Kernel:** Dùng chung một phần mô hình.
     - **Customer / Supplier:** Bên phụ thuộc (Customer) đặt hàng yêu cầu cho bên cung cấp (Supplier).
     - **Open Host Service (OHS) / Published Language (PL):** Bên cung cấp mở ra giao thức chuẩn (như REST/JSON hoặc Protobuf) cho các bên khác gọi.
     - **Anti-Corruption Layer (ACL - Lớp chống tha hóa):** Lớp phiên dịch đứng chắn giữa 2 Bounded Context, chuyển đổi mô hình dữ liệu bên ngoài sang mô hình nội bộ, bảo vệ lõi nghiệp vụ không bị phụ thuộc cấu trúc của đối tác.

```mermaid
flowchart TD
    subgraph Strategic DDD
        Domain["E-Commerce Domain"] --> Core["Core Domain: Ordering & Specs Engine"]
        Domain --> Supporting["Supporting: Catalog & Inventory"]
        Domain --> Generic["Generic: Auth & Notification"]

        Core -.-> BC1["Order Bounded Context"]
        Supporting -.-> BC2["Catalog Bounded Context"]
        Generic -.-> BC3["Auth Bounded Context"]
        Generic -.-> BC4["Notification Bounded Context"]

        BC1 <-->|Anti-Corruption Layer - ACL| BC2
        BC1 -->|Domain Event: OrderCreated| BC4
        BC3 -->|Open Host Service - JWT| BC1
    end
```

### 1.3. Các khái niệm Tactical DDD (Thiết kế Tiểu tiết)
Tactical DDD cung cấp các mẫu thiết kế hướng đối tượng (Design Patterns) cụ thể để cài đặt bên trong một Bounded Context:

1. **Entity (Thực thể):** Đối tượng có định danh duy nhất (Identity) xuyên suốt vòng đời. Hai Entity có thuộc tính giống hệt nhau nhưng khác ID vẫn là hai đối tượng khác nhau (ví dụ: `OrderItem` có ID riêng biệt).
2. **Value Object (Đối tượng giá trị - VO):** Đối tượng không có định danh, tính bằng giá trị của toàn bộ thuộc tính, có tính chất **bất biến (Immutable)**.
   - *Ví dụ điển hình:* `Money` đóng gói số tiền (`BigDecimal amount`) và loại tiền tệ (`String currency = "VND"`). Khi cộng tiền, nó trả về một đối tượng `Money` mới mà không sửa đối tượng cũ, triệt tiêu lỗi làm tròn của kiểu `double/float`.
3. **Aggregate & Aggregate Root (Tập hợp & Gốc tập hợp):**
   - Cụm các Entity và Value Object liên quan chặt chẽ với nhau, được xử lý như một đơn vị giao dịch toàn vẹn.
   - **Aggregate Root:** Thực thể duy nhất đứng đầu Aggregate, là điểm truy cập duy nhất từ bên ngoài vào. Mọi thay đổi dữ liệu của các Entity con bên trong Aggregate đều bắt buộc phải đi qua các phương thức của Aggregate Root để bảo vệ **bất biến nghiệp vụ (Invariants)**.
   - *Ví dụ:* `Order` là Aggregate Root, chứa danh sách `List<OrderItem>`. Không bên ngoài nào được tự ý chèn thẳng phần tử vào `order_items` trong CSDL mà bắt buộc phải gọi `order.addItem(...)`.
4. **Domain Event (Sự kiện miền):** Bản ghi lại một sự kiện nghiệp vụ quan trọng đã diễn ra trong quá khứ (đặt theo thì quá khứ: `OrderCreatedEvent`, `OrderPaidEvent`, `OrderCancelledEvent`).
5. **Repository (Kho lưu trữ):** Giao diện trừu tượng mô phỏng tập hợp các Aggregate trong bộ nhớ, cung cấp các hành vi tìm kiếm, thêm mới, lưu trữ mà không để lộ chi tiết công nghệ CSDL (SQL/NoSQL) ra miền nghiệp vụ.

### 1.4. Quy trình phân tích thiết kế theo DDD
1. **Bước 1: Event Storming:** Họp giữa Domain Experts và Developers, dán các thẻ sự kiện miền (màu cam) theo dòng thời gian để tìm hiểu toàn bộ quy trình nghiệp vụ.
2. **Bước 2: Xác định Bounded Contexts & Ubiquitous Language:** Nhóm các sự kiện và thực thể liên quan lại thành các ngữ cảnh ranh giới độc lập.
3. **Bước 3: Xây dựng Context Map:** Định nghĩa mối quan hệ OHS, ACL, Pub-Sub giữa các Bounded Context.
4. **Bước 4: Thiết kế Tactical DDD cho từng Context:** Xác định Aggregate Roots, Entities, Value Objects, Domain Services và Domain Events.
5. **Bước 5: Lựa chọn hạ tầng kỹ thuật (Database-per-Service):** Chọn CSDL phù hợp nhất với mô hình của từng Context (Polyglot Persistence).

### 1.5. Hiện thực hóa dự án mẫu & Mã nguồn minh họa
Trong hệ thống Sàn thương mại điện tử linh kiện công nghệ, vi dịch vụ `order-service` là minh chứng chuẩn mực nhất cho Tactical DDD:

#### Value Object `Money` (Bất biến - Immutable):
```java
@Embeddable
@Getter
@EqualsAndHashCode
public class Money implements Serializable {
    private final BigDecimal amount;
    private final String currency;

    protected Money() { this.amount = BigDecimal.ZERO; this.currency = "VND"; }

    public Money(BigDecimal amount, String currency) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Số tiền không được phép âm!");
        }
        this.amount = amount.setScale(2, RoundingMode.HALF_UP);
        this.currency = (currency != null) ? currency : "VND";
    }

    public Money plus(Money other) {
        return new Money(this.amount.add(other.amount), this.currency);
    }

    public Money multiply(int factor) {
        return new Money(this.amount.multiply(BigDecimal.valueOf(factor)), this.currency);
    }
}
```

#### Aggregate Root `Order` (Bảo vệ bất biến nghiệp vụ):
```java
@Entity
@Table(name = "orders")
@Getter
public class Order {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String orderCode;
    
    @Enumerated(EnumType.STRING)
    private OrderStatus status = OrderStatus.PENDING;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    @Embedded
    private Money totalAmount = Money.zero();

    // Bất biến nghiệp vụ: Chỉ cho phép thêm mặt hàng khi đơn đang PENDING
    public void addItem(String productId, String productName, BigDecimal unitPrice, int quantity) {
        if (this.status != OrderStatus.PENDING) {
            throw new IllegalStateException("Không thể thêm linh kiện vào đơn hàng đã xác nhận hoặc đã hủy!");
        }
        OrderItem item = OrderItem.create(productId, productName, unitPrice, quantity);
        item.setOrder(this);
        this.items.add(item);
        recalculateTotal();
    }

    public void recalculateTotal() {
        Money sum = Money.zero();
        for (OrderItem item : items) {
            sum = sum.plus(item.getSubtotal());
        }
        this.totalAmount = sum;
    }
}
```

---

## CHƯƠNG 2: KIẾN TRÚC SẠCH (CLEAN ARCHITECTURE)

### 2.1. Giới thiệu & Triết lý của Robert C. Martin
Clean Architecture được Robert C. Martin (Uncle Bob) công bố năm 2012 nhằm tổng hợp các tư tưởng tiến bộ nhất của Hexagonal Architecture, Onion Architecture và Screaming Architecture.

Triết lý tối cao của Clean Architecture: **"Mã nguồn nghiệp vụ cốt lõi không được phép phụ thuộc vào Framework, Giao diện (UI) hay Cơ sở dữ liệu (Database). Ngược lại, Framework, UI và Database chỉ là các chi tiết bên ngoài (Details/Plugins) phục vụ cho nghiệp vụ"**.

### 2.2. Quy tắc phụ thuộc (The Dependency Rule) & 4 vòng tròn đồng tâm
Kiến trúc được tổ chức dưới dạng 4 vòng tròn đồng tâm từ trong ra ngoài:

```mermaid
flowchart TD
    subgraph Clean Architecture Layers
        Frameworks["4. Frameworks & Drivers (Hạ tầng, Web, CSDL, Broker, Docker)"]
        Adapters["3. Interface Adapters (Controllers, Gateways, Presenters, Repositories)"]
        UseCases["2. Application Business Rules (Use Cases Interactors)"]
        Entities["1. Enterprise Business Rules (Domain Entities & Value Objects)"]

        Frameworks --> Adapters
        Adapters --> UseCases
        UseCases --> Entities
    end
```

**Quy tắc phụ thuộc tối cao (The Dependency Rule):**  
> *"Mọi mũi tên phụ thuộc mã nguồn chỉ được phép trỏ **TỪ NGOÀI VÀO TRONG**. Lớp bên trong tuyệt đối không được biết bất kỳ điều gì về lớp bên ngoài. Không một cái tên nào của hàm, class hay thư viện ở vòng ngoài được xuất hiện ở vòng trong."*

1. **Vòng 1 - Entities (Doanh nghiệp):** Đóng gói các Business Rules chung nhất của doanh nghiệp (ví dụ: thực thể `Order`, `Money`). Lớp này bền vững nhất, ít thay đổi nhất.
2. **Vòng 2 - Use Cases (Quy tắc ứng dụng):** Chứa các luồng công việc cụ thể của hệ thống (ví dụ: `CreateOrderUseCase`, `CancelOrderUseCase`). Use Case điều phối luồng dữ liệu từ và đến các Entity.
3. **Vòng 3 - Interface Adapters (Bộ chuyển đổi giao diện):** Chuyển đổi định dạng dữ liệu từ định dạng thuận tiện cho Use Case và Entity sang định dạng thuận tiện cho các tác nhân bên ngoài (ví dụ: REST Controllers, JSON DTOs, Repository Implementations).
4. **Vòng 4 - Frameworks & Drivers (Khung phát triển & Trình điều khiển):** Vòng ngoài cùng chứa các công cụ cụ thể: Spring Boot, Netty, Hibernate, PostgreSQL Driver, RabbitMQ Client, Docker.

### 2.3. Quy trình phân tích thiết kế theo Clean Architecture
1. **Phân tích Use Cases người dùng:** Xác định tác nhân (Actors) và các luồng hành vi (Scenarios).
2. **Định nghĩa Input/Output Ports:** Tạo Interface cho Use Case nhận dữ liệu vào (Input Port) và trả dữ liệu ra (Output Port).
3. **Xây dựng Interactor:** Cài đặt logic nghiệp vụ điều phối trong Use Case Interactor độc lập với Web/HTTP.
4. **Áp dụng Dependency Inversion Principle (DIP):** Tạo Interface `OrderRepository` ở lớp trong; lớp Infrastructure ở ngoài sẽ `implements` interface đó.

### 2.4. Cấu trúc mã nguồn Clean Architecture trong dự án
```
com.haui.order/
├── domain/                    <-- Vòng 1: Entities & Value Objects (Thuần Java)
│   ├── Order.java
│   ├── OrderItem.java
│   └── Money.java
├── service/                   <-- Vòng 2: Use Cases Interactors
│   └── OrderApplicationService.java (Tạo đơn, xác thực quy tắc)
├── client/ & event/           <-- Vòng 3: Adapters (ACL & Messaging)
│   ├── CatalogClient.java     (Gọi sang Catalog)
│   └── OrderEventPublisher.java (Phát sự kiện)
├── controller/ & repository/  <-- Vòng 3: Interface Adapters
│   ├── OrderController.java   (REST API)
│   └── OrderRepository.java   (Interface JPA)
└── config/                    <-- Vòng 4: Frameworks & Drivers (Spring Boot, RabbitMQ)
    └── RabbitMQConfig.java
```

---

## CHƯƠNG 3: KIẾN TRÚC CỦ HÀNH (ONION ARCHITECTURE)

### 3.1. Giới thiệu & Bối cảnh ra đời
Onion Architecture được Jeffrey Palermo đề xuất năm 2008 nhằm giải quyết điểm yếu chí mạng của mô hình **Kiến trúc 3 lớp truyền thống (3-Tier: UI -> Business Logic -> Data Access)**.

Trong kiến trúc 3 lớp truyền thống, tầng Business Logic bị phụ thuộc trực tiếp vào tầng Data Access (Database-centric). Khi cấu trúc bảng trong CSDL thay đổi, toàn bộ logic nghiệp vụ bị rung lắc theo.

Onion Architecture đảo ngược hoàn toàn điều đó: **Domain Model được đặt tại tâm củ hành (Core)**. Tất cả các lớp khác bao bọc xung quanh theo các vòng vỏ hành:

```mermaid
flowchart TD
    subgraph Onion Architecture
        Infra["Vỏ ngoài: Infrastructure & UI (Web, CSDL, Mail, Broker)"]
        AppService["Vòng 3: Application Services (Điều phối luồng nghiệp vụ)"]
        DomainService["Vòng 2: Domain Services (Nghiệp vụ liên Aggregate)"]
        DomainModel["Tâm củ hành: Domain Model (Entities, Value Objects, Enums)"]

        Infra --> AppService
        AppService --> DomainService
        DomainService --> DomainModel
    end
```

### 3.2. Cấu trúc các lớp của Onion Architecture
1. **Domain Model (Tâm củ hành):** Chứa các thực thể cốt lõi, Value Objects, không phụ thuộc vào bất kỳ thư viện hay framework nào.
2. **Domain Services:** Chứa các logic nghiệp vụ không thuộc về một Entity đơn lẻ mà liên quan đến sự tương tác giữa nhiều Entity/Aggregate khác nhau.
3. **Application Services:** Đóng vai trò lớp bao bọc điều phối. Nhận request, gọi Domain Services/Entities xử lý, giao tiếp với các Interface lưu trữ.
4. **Outer Ring (Infrastructure & UI):** Chứa tầng giao diện (REST/GraphQL), các Adapter kết nối Database, File system, Message Broker.

### 3.3. So sánh chuyên sâu: 3-Tier vs Onion Architecture

| Tiêu chí so sánh | Kiến trúc 3 lớp truyền thống (3-Tier) | Kiến trúc Củ hành (Onion Architecture) |
| :--- | :--- | :--- |
| **Trọng tâm thiết kế** | Hướng CSDL (Database-Centric). Thiết kế bảng trước, viết code sau. | Hướng Miền (Domain-Centric). Thiết kế mô hình nghiệp vụ trước, chọn CSDL sau. |
| **Mối quan hệ phụ thuộc** | `UI -> Business Logic -> Data Access -> DB` (Phụ thuộc xuôi dòng). | Các lớp ngoài cùng phụ thuộc hướng tâm vào Domain Core. |
| **Tính khả chuyển (Portability)** | Thay đổi CSDL (ví dụ từ SQL sang NoSQL) đòi hỏi đập đi viết lại phần lớn Business Layer. | Thay đổi CSDL chỉ cần viết Adapter mới ở vỏ ngoài, lõi nghiệp vụ bên trong giữ nguyên 100%. |
| **Khả năng kiểm thử (Testability)**| Rất khó viết Unit Test độc lập nếu không có kết nối CSDL thực tế. | Rất dễ dàng viết Unit Test cho Domain Model vì hoàn toàn không dính líu đến CSDL hay Web context. |

---

## CHƯƠNG 4: KIẾN TRÚC LỤC GIÁC (HEXAGONAL ARCHITECTURE - PORTS & ADAPTERS)

### 4.1. Giới thiệu & Triết lý của Alistair Cockburn
Hexagonal Architecture (còn gọi là Kiến trúc Cổng và Bộ chuyển đổi - **Ports and Adapters**) được Alistair Cockburn giới thiệu năm 2005.

Mục tiêu cốt lõi: **Cho phép ứng dụng được điều khiển bình đẳng bởi người dùng qua Web UI, bởi hệ thống khác qua REST API, hoặc bởi kịch bản tự động kiểm thử (Test Scripts); đồng thời cho phép ứng dụng được kết nối linh hoạt với bất kỳ loại CSDL hay dịch vụ bên ngoài nào mà không cần sửa đổi mã nguồn ứng dụng lõi**.

```mermaid
flowchart LR
    subgraph Driving Side (Inbound)
        WebBrowser["Web Browser"] -->|HTTP / JSON| RestAdapter["REST Controller Adapter"]
        MobileApp["Mobile App"] -->|gRPC| GrpcAdapter["gRPC Adapter"]
    end

    RestAdapter --> InPort["Driving Port (Inbound Interface)"]
    GrpcAdapter --> InPort

    subgraph Hexagon Core
        InPort --> CoreApp["Application Core<br/>(Domain & Use Cases)"]
        CoreApp --> OutPort["Driven Port (Outbound Interface)"]
    end

    subgraph Driven Side (Outbound)
        OutPort --> PostgresAdapter["PostgreSQL Repository Adapter"]
        OutPort --> RabbitAdapter["RabbitMQ Event Publisher Adapter"]
    end

    PostgresAdapter --> DB[(PostgreSQL)]
    RabbitAdapter --> Broker{{RabbitMQ}}
```

### 4.2. Khái niệm Driving (Inbound) và Driven (Outbound)
Khối lục giác phân chia thế giới tương tác thành 2 nửa rõ rệt:

1. **Driving Side (Phía chủ động / Inbound):**
   - Tác nhân bên ngoài muốn chủ động kích hoạt hành động bên trong ứng dụng (Người dùng bấm nút, Hệ thống khác gọi webhook, Timer kích hoạt).
   - **Inbound Port (Cổng vào):** Là các Java Interface do Lõi ứng dụng định nghĩa (ví dụ: `CreateOrderServicePort`).
   - **Inbound Adapter (Bộ chuyển đổi vào):** Nhận tín hiệu từ bên ngoài, chuyển thành lời gọi phương thức của Inbound Port (ví dụ: `OrderController` nhận HTTP JSON POST và gọi Port).

2. **Driven Side (Phía bị động / Outbound):**
   - Ứng dụng lõi cần sự trợ giúp từ bên ngoài để hoàn thành tác vụ (Lưu vào CSDL, Gửi message lên Broker, Gọi bên thứ 3).
   - **Outbound Port (Cổng ra):** Interface do Lõi định nghĩa mô tả nhu cầu (ví dụ: `OrderRepositoryPort`, `NotificationEventPublisherPort`).
   - **Outbound Adapter (Bộ chuyển đổi ra):** Cài đặt cụ thể của Outbound Port bằng công nghệ bên ngoài (ví dụ: `JpaOrderRepositoryAdapter` kết nối PostgreSQL, `RabbitMQOrderPublisherAdapter` kết nối RabbitMQ).

### 4.3. Cơ chế "Cắm - Rút" linh hoạt (Pluggability)
Nhờ sự phân tách tuyệt đối qua Port, ứng dụng có thể "rút" kết nối PostgreSQL ra và "cắm" MongoDB vào, hoặc "rút" RabbitMQ ra và "cắm" Apache Kafka vào mà **không cần chỉnh sửa một dòng code nào trong Lõi lục giác**!

---

## CHƯƠNG 5: PHƯƠNG PHÁP THIẾT KẾ KẾT HỢP (HYBRID ARCHITECTURE IN MICROSERVICES)

### 5.1. Lý do tất yếu dẫn đến Phương pháp kết hợp trong Microservices
Trong thực tế doanh nghiệp, **không có một phương pháp đơn lẻ nào giải quyết được trọn vẹn mọi khía cạnh của một hệ thống phân tán phức tạp**:
- **DDD** xuất sắc ở tầng vĩ mô (chia Bounded Contexts) và tầng vi mô (Aggregate Root), nhưng không hướng dẫn chi tiết cách tổ chức package kết nối Web và Database.
- **Hexagonal Architecture** xuất sắc ở cơ chế "Cắm - Rút" Ports & Adapters, nhưng không đưa ra quy tắc mô hình hóa nghiệp vụ bên trong khối lục giác.
- **Clean Architecture & Onion** đưa ra quy tắc phân tầng hướng tâm rất chặt chẽ, nhưng cần sự kết hợp với Event-Driven Architecture để truyền thông phi phong tỏa giữa các dịch vụ.

👉 **Phương pháp kết hợp (Hybrid Architecture)** chính là câu trả lời toàn diện nhất:
1. Ở mức **Toàn hệ thống (System Level):** Áp dụng **Strategic DDD** để phân rã Bounded Contexts, kết hợp mô hình **API Gateway** và **Event-Driven Messaging** (RabbitMQ/Kafka).
2. Ở mức **Ranh giới dịch vụ (Service Boundary):** Áp dụng **Hexagonal Architecture (Ports & Adapters)** để độc lập hóa hoàn toàn hạ tầng giao tiếp (REST, gRPC, Message Broker).
3. Ở mức **Lõi bên trong dịch vụ (Service Internal):** Áp dụng **Clean Architecture** (phân tầng phụ thuộc hướng tâm) và **Tactical DDD** (Aggregate Root, Value Object `Money`, Price Snapshot).

### 5.2. Mô hình Kiến trúc Tổng thể Hệ thống Sàn Đồ Công nghệ (Tech Ecommerce)

Hệ thống được thiết kế với **5 Microservices** độc lập, kết hợp công nghệ **Spring WebFlux phi phong tỏa** và **Quarkus siêu nhẹ**:

```mermaid
flowchart TD
    Client["Client / Browser / Mobile App"] -->|Cổng 8080| Gateway["api-gateway<br/>Spring Cloud Gateway + Netty<br/>AuthenticationFilter (Stateless JWT)"]

    Gateway -->|/api/auth/**| AuthSvc["auth-service (Port 8082)<br/>Spring Boot + Security<br/>PostgreSQL (auth_db)"]
    Gateway -->|/api/products/** (REST & SSE)| CatalogSvc["catalog-service (Port 8081)<br/>Spring WebFlux Non-Blocking<br/>MongoDB (catalog_db)<br/>Dynamic Hardware Specs JSON"]
    Gateway -->|/api/orders/** (JWT Protected)| OrderSvc["order-service (Port 8083)<br/>Tactical DDD + Hexagonal Ports<br/>PostgreSQL (order_db)<br/>Aggregate Root & Price Snapshot"]
    Gateway -->|/api/notifications/**| NotifSvc["notification-service (Port 8084)<br/>Quarkus 3.x Reactive AMQP<br/>RAM < 35MB - Zero Footprint"]

    OrderSvc -.->|ACL WebClient (Price Snapshot)| CatalogSvc
    OrderSvc -->|Publish 'OrderCreatedEvent'| RabbitMQ{"RabbitMQ Broker (Port 5672)<br/>Exchange: order.exchange<br/>Queue: order.created"}
    RabbitMQ -->|Reactive Consumer| NotifSvc
```

### 5.3. Cài đặt chi tiết 5 Microservices trong Hệ thống

#### 1. `api-gateway` (Supporting Context):
- **Nhiệm vụ:** Điểm truy cập duy nhất (Single Entry Point), định tuyến ngược (Reverse Proxy), cấu hình CORS tập trung và bảo mật JWT.
- **Công nghệ:** Spring Cloud Gateway 2023 chạy trên nền **Netty Non-blocking EventLoop**.
- **Điểm nhấn:** Filter `AuthenticationFilter` tự động giải mã chữ ký JWT (Stateless OHS), gắn thêm các Headers `X-User-Id`, `X-User-Name`, `X-User-Role` và chuyển tiếp xuống các dịch vụ nội bộ mà **không cần gọi REST ngược lại Auth Service**, loại bỏ hoàn toàn nguy cơ nghẽn cổ chai (Bottleneck).

#### 2. `catalog-service` (Core Domain - Reactive Non-blocking):
- **Nhiệm vụ:** Quản lý danh mục linh kiện phần cứng với bộ thông số kỹ thuật động (Dynamic Hardware Specifications).
- **Công nghệ:** **Spring WebFlux (Project Reactor)** kết hợp **Reactive MongoDB Driver**.
- **Đột phá kỹ thuật:** 
  - Lưu thông số kỹ thuật động dưới dạng `Map<String, Object> attributes` trong document JSON MongoDB (CPU có socket/cores/tdp; GPU có vram/cuda; RAM có bus/rgb...).
  - Hỗ trợ endpoint `/api/products/stream` sử dụng giao thức **Server-Sent Events (SSE)** thông qua `Sinks.Many<Product>`, đẩy dữ liệu cập nhật theo thời gian thực xuống Client mà không cần người dùng tải lại trang.

#### 3. `order-service` (Core Domain - Tactical DDD & Ports & Adapters):
- **Nhiệm vụ:** Tạo đơn hàng, điều phối vòng đời đơn và bảo vệ bất biến nghiệp vụ.
- **Công nghệ:** Spring Boot, Spring Data JPA, PostgreSQL, Spring AMQP (RabbitMQ).
- **Mô hình kiến trúc:**
  - **Inbound Port / Adapter:** `OrderController` tiếp nhận request HTTP JSON từ Gateway.
  - **Application Service (Use Case):** `OrderApplicationService` điều phối nghiệp vụ.
  - **Outbound Port / Adapter (ACL):** `CatalogClient` gọi sang Catalog Service để kiểm tra linh kiện và chụp ảnh giá bán (**Price Snapshot**).
  - **Outbound Port / Adapter (Messaging):** `OrderEventPublisher` đóng gói và gửi `OrderCreatedEvent` sang RabbitMQ.

#### 4. `auth-service` (Generic Subdomain):
- **Nhiệm vụ:** Đăng ký, đăng nhập tài khoản, mã hóa mật khẩu bằng thuật toán an toàn `BCryptPasswordEncoder` và cấp phát JWT Token thời hạn 24 giờ.
- **Công nghệ:** Spring Boot, Spring Security, JJWT 0.12, PostgreSQL (`auth_db`).

#### 5. `notification-service` (Generic Subdomain - Quarkus Supercharged Java):
- **Nhiệm vụ:** Lắng nghe sự kiện `OrderCreatedEvent` từ RabbitMQ bất đồng bộ, mô phỏng gửi email hóa đơn cho khách.
- **Công nghệ:** **Quarkus 3.15 LTS (Supersonic Subatomic Java)**, SmallRye Reactive Messaging.
- **Hiệu năng vượt trội:** Chỉ tiêu thụ từ **25MB - 35MB RSS RAM** (so với 200MB của Spring Boot), thời gian khởi động tính bằng mili-giây, xử lý luồng sự kiện non-blocking.

### 5.4. Lưu trữ đa mô hình (Polyglot Persistence)
Hệ thống kết hợp 2 loại cơ sở dữ liệu để phát huy tối đa thế mạnh của từng loại:
- **PostgreSQL 16 (RDBMS):** Đảm bảo tính toàn vẹn giao dịch và chuẩn ACID tuyệt đối cho tài khoản người dùng (`auth_db`) và thông tin đơn hàng/tiền tệ (`order_db`).
- **MongoDB 7.0 (NoSQL Document):** Lưu trữ bán cấu trúc dạng JSON linh hoạt cho danh mục linh kiện máy tính (`catalog_db`), hỗ trợ tìm kiếm và mở rộng thuộc tính phần cứng mà không cần migrate bảng CSDL.

### 5.5. Cài đặt triển khai tự động DevOps (Docker Compose)
Toàn bộ 8 containers được khai báo trong file [`docker-compose.yml`](file:///d:/MicroService-Projects/tech-ecommerce/docker-compose.yml) với cơ chế giám sát sức khỏe (Health Check), mạng ảo độc lập `micro-net` và **chiến lược giới hạn bộ nhớ nghiêm ngặt (Memory Limits)**:

```yaml
services:
  postgres:
    image: postgres:16-alpine
    deploy: { resources: { limits: { memory: 512M } } }
    volumes:
      - ./scripts/init-postgres.sql:/docker-entrypoint-initdb.d/init-postgres.sql:ro

  mongo:
    image: mongo:7.0
    deploy: { resources: { limits: { memory: 512M } } }

  rabbitmq:
    image: rabbitmq:3.13-management-alpine
    deploy: { resources: { limits: { memory: 384M } } }

  catalog-service:
    build: ./catalog-service
    deploy: { resources: { limits: { memory: 384M } } }

  auth-service:
    build: ./auth-service
    deploy: { resources: { limits: { memory: 384M } } }

  order-service:
    build: ./order-service
    deploy: { resources: { limits: { memory: 384M } } }

  notification-service:
    build: ./notification-service
    deploy: { resources: { limits: { memory: 192M } } }

  api-gateway:
    build: ./api-gateway
    deploy: { resources: { limits: { memory: 384M } } }
```
> **Tổng lượng RAM tiêu thụ tối đa của toàn bộ 8 containers chỉ là ~3.1 GB**, đảm bảo hệ thống vận hành cực kỳ mượt mà, không bị giật lag trên máy tính 8GB hoặc 16GB RAM.

### 5.6. Kịch bản kiểm thử toàn diện hệ thống (End-to-End Testing)
Hệ thống tích hợp sẵn script tự động hóa kiểm thử [`scripts/test-system.ps1`](file:///d:/MicroService-Projects/tech-ecommerce/scripts/test-system.ps1):

1. **Kiểm tra sức khỏe 5 Services (Health Checks):** Gọi endpoint `/actuator/health` của từng service qua Gateway.
2. **Xác thực & Cấp phát JWT:** Gọi `POST /api/auth/login` với tài khoản `admin` / `admin123`, nhận Bearer Token.
3. **Truy vấn Danh mục linh kiện (WebFlux Reactive):** Gọi `GET /api/products` lấy danh sách phần cứng đã seed sẵn trong MongoDB.
4. **Tạo đơn hàng bảo mật bằng JWT (Order Service + Tactical DDD):** Gọi `POST /api/orders` kèm Bearer Token. Aggregate Root `Order` tính tiền bằng Value Object `Money`, lưu PostgreSQL và phát tán `OrderCreatedEvent` sang RabbitMQ.
5. **Kiểm tra Thông báo bất đồng bộ (Quarkus Notification):** Gọi `GET /api/notifications` kiểm tra Quarkus đã tiêu thụ thành công message từ RabbitMQ queue `order.created`.

---

## CHƯƠNG 6: BẢNG SO SÁNH TỔNG HỢP & ĐÁNH GIÁ LỰA CHỌN KIẾN TRÚC

| Tiêu chí so sánh | Domain-Driven Design (DDD) | Clean Architecture | Onion Architecture | Hexagonal (Ports & Adapters) | Phương pháp kết hợp (Hybrid) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Tác giả & Năm công bố** | Eric Evans (2003) | Robert C. Martin (2012) | Jeffrey Palermo (2008) | Alistair Cockburn (2005) | Cộng đồng Microservices Enterprise |
| **Trọng tâm cốt lõi** | Mô hình nghiệp vụ & Ngôn ngữ phổ quát | Quy tắc phụ thuộc hướng tâm & Use Cases | Domain Model làm tâm, độc lập CSDL | Cổng (Ports) & Bộ chuyển đổi (Adapters) | Strategic DDD + Hexagonal Ports + Clean Use Cases |
| **Khả năng phân chia Microservices** | **Rất xuất sắc** (Nhờ Bounded Contexts) | Trung bình (Tập trung bên trong service) | Trung bình (Tập trung bên trong service) | Tốt (Dễ cắm rút giao thức gRPC/REST/Event) | **Hoàn hảo nhất** cho hệ sinh thái phân tán |
| **Độ độc lập công nghệ / CSDL** | Cao | Rất cao | Rất cao | Cực kỳ cao ("Cắm - Rút" linh hoạt) | Tuyệt đối (Polyglot Persistence) |
| **Khả năng kiểm thử (Testability)** | Rất cao (Test thuần logic nghiệp vụ) | Rất cao (Mock Interfaces Use Cases) | Rất cao (Domain cô lập ở tâm) | Rất cao (Thay Adapter bằng Test Doubles) | Toàn diện (Từ Unit Test đến End-to-End) |
| **Độ phức tạp khi cài đặt ban đầu** | Cao (Cần chuyên gia nghiệp vụ & hiểu biết sâu) | Trung bình - Cao | Trung bình | Trung bình | Cao (Đòi hỏi thiết kế bài bản) |
| **Phù hợp nhất cho bài toán** | Nghiệp vụ cốt lõi phức tạp, quy mô lớn | Ứng dụng doanh nghiệp đòi hỏi bảo trì dài hạn | Hệ thống muốn tách rời hoàn toàn Data Access | Hệ thống có nhiều kênh đầu vào/đầu ra đa dạng | **Hệ thống Microservices quy mô lớn, thương mại điện tử** |

---

## TÀI LIỆU THAM KHẢO

1. **Evans, Eric (2003).** *Domain-Driven Design: Tackling Complexity in the Heart of Software.* Addison-Wesley Professional.
2. **Martin, Robert C. (2017).** *Clean Architecture: A Craftsman's Guide to Software Structure and Design.* Prentice Hall.
3. **Palermo, Jeffrey (2008).** *The Onion Architecture.* Programming with Jeffrey Palermo Blog Series.
4. **Cockburn, Alistair (2005).** *Hexagonal Architecture (Ports and Adapters Pattern).* Alistair.Cockburn.us.
5. **Vernon, Vaughn (2013).** *Implementing Domain-Driven Design.* Addison-Wesley.
6. **Newman, Sam (2021).** *Building Microservices: Designing Fine-Grained Systems (2nd Edition).* O'Reilly Media.
7. **Tài liệu bài giảng học phần:** *Phát triển phần mềm hướng dịch vụ* - ThS. Hà Mạnh Đào, Khoa Công nghệ Thông tin, Đại học Công nghiệp Hà Nội.
