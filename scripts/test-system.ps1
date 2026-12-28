# ==============================================================================
# Tech Ecommerce Microservices - Kịch bản kiểm thử toàn diện hệ thống (End-to-End)
# ==============================================================================

Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "   BẮT ĐẦU KIỂM THỬ HỆ THỐNG MICROSERVICES SÀN ĐỒ CÔNG NGHỆ (CUỐI KỲ) " -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan

$GATEWAY = "http://localhost:8080"
$AUTH = "http://localhost:8082"
$CATALOG = "http://localhost:8081"
$ORDER = "http://localhost:8083"
$NOTIF = "http://localhost:8084"
$AI = "http://localhost:8085"

# 1. Kiểm tra trạng thái các Service
Write-Host "`n[1/6] Kiểm tra Health Checks..." -ForegroundColor Yellow

function Test-Endpoint($name, $url) {
    try {
        $res = Invoke-RestMethod -Uri $url -Method Get -TimeoutSec 3 -ErrorAction Stop
        Write-Host "  [OK] ${name}: Dang hoat dong tot" -ForegroundColor Green
        return $true
    } catch {
        Write-Host "  [WARN] ${name}: Chua san sang tai $url" -ForegroundColor Red
        return $false
    }
}

Test-Endpoint "API Gateway" "$GATEWAY/actuator/health"
Test-Endpoint "Catalog Service (WebFlux + Mongo)" "$CATALOG/actuator/health"
Test-Endpoint "Auth Service (JWT + PostgreSQL)" "$AUTH/actuator/health"
Test-Endpoint "Order Service (DDD + RabbitMQ)" "$ORDER/actuator/health"
Test-Endpoint "Notification Service (Quarkus)" "$NOTIF/api/notifications/status"
Test-Endpoint "AI Assistant Service (FastAPI + RAG)" "$AI/api/ai/health"

# 2. Xác thực người dùng (Auth Flow)
Write-Host "`n[2/6] Kiem tra Auth Service & Cap phat JWT Token..." -ForegroundColor Yellow
$loginPayload = @{
    username = "admin"
    password = "admin123"
} | ConvertTo-Json

try {
    $loginRes = Invoke-RestMethod -Uri "$GATEWAY/api/auth/login" -Method Post -Body $loginPayload -ContentType "application/json"
    $TOKEN = $loginRes.token
    Write-Host "  [OK] Dang nhap thanh cong voi Admin!" -ForegroundColor Green
    Write-Host "  Token prefix: $($TOKEN.Substring(0, 25))..." -ForegroundColor DarkGray
} catch {
    Write-Host "  [FAIL] Khong the dang nhap qua Gateway: $($_.Exception.Message)" -ForegroundColor Red
}

# 3. Tra cứu danh mục linh kiện (Catalog WebFlux Flow)
Write-Host "`n[3/6] Kiem tra Catalog Service (WebFlux Reactive)..." -ForegroundColor Yellow
try {
    $products = Invoke-RestMethod -Uri "$GATEWAY/api/products" -Method Get
    Write-Host "  [OK] Da lay duoc $($products.Count) linh kien tu MongoDB reactive:" -ForegroundColor Green
    foreach ($p in $products) {
        Write-Host "    - [$($p.sku)] $($p.name) | Gia: $($p.price) VND | Ton: $($p.stock)" -ForegroundColor Cyan
    }
    $firstProduct = $products[0]
} catch {
    Write-Host "  [FAIL] Khong the lay danh sach linh kien: $($_.Exception.Message)" -ForegroundColor Red
}

# 4. Đặt hàng qua Order Service (Yêu cầu JWT Token bảo vệ)
Write-Host "`n[4/6] Kiem tra Dat hang (Order Service with Tactical DDD & ACL)..." -ForegroundColor Yellow
if ($TOKEN -and $firstProduct) {
    $orderPayload = @{
        customerId = 1
        customerName = "Le Minh Tuyen"
        customerEmail = "tuyenlm@haui.edu.vn"
        shippingAddress = "HaUI, Bac Tu Liem, Ha Noi"
        notes = "Giao gio hanh chinh, dong goi chong soc ky"
        items = @(
            @{
                productId = $firstProduct.id
                productName = $firstProduct.name
                unitPrice = $firstProduct.price
                quantity = 1
            }
        )
    } | ConvertTo-Json -Depth 5

    try {
        $headers = @{
            "Authorization" = "Bearer $TOKEN"
        }
        $orderRes = Invoke-RestMethod -Uri "$GATEWAY/api/orders" -Method Post -Body $orderPayload -ContentType "application/json" -Headers $headers
        Write-Host "  [OK] Tao don hang thanh cong! Ma don: $($orderRes.orderCode)" -ForegroundColor Green
        Write-Host "       Tong tien: $($orderRes.totalAmount.amount) VND | Trang thai: $($orderRes.status)" -ForegroundColor Cyan
        $orderCode = $orderRes.orderCode
    } catch {
        Write-Host "  [FAIL] Khong the tao don hang: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    Write-Host "  [SKIP] Bo qua vi thieu Token hoac Danh muc san pham" -ForegroundColor Yellow
}

# 5. Kiểm tra sự kiện tại Notification Service (Quarkus)
Write-Host "`n[5/6] Kiem tra Notification Service (Quarkus AMQP Consumer)..." -ForegroundColor Yellow
Start-Sleep -Seconds 2
try {
    $notifs = Invoke-RestMethod -Uri "$GATEWAY/api/notifications" -Method Get
    Write-Host "  [OK] Quarkus da nhan duoc $($notifs.Count) thong bao tu RabbitMQ:" -ForegroundColor Green
    foreach ($n in $notifs) {
        Write-Host "    - [Ma don: $($n.orderCode)] Gui email cho $($n.customerName) ($($n.customerEmail)) | Tien: $($n.totalAmount) VND" -ForegroundColor Magenta
    }
} catch {
    Write-Host "  [INFO] Co the kiem tra truc tiep tren Notification Service tai $NOTIF/api/notifications" -ForegroundColor DarkGray
}

# 6. Kiểm tra AI Assistant Service (RAG PC Build Advisor)
Write-Host "`n[6/6] Kiem tra AI Assistant Service (RAG PC Build Advisor)..." -ForegroundColor Yellow
$aiPayload = @{
    message = "Tu van cho toi bo PC 25 trieu choi game Black Myth Wukong"
    budget = 25000000
    purpose = "gaming"
} | ConvertTo-Json

try {
    $aiRes = Invoke-RestMethod -Uri "$GATEWAY/api/ai/chat" -Method Post -Body $aiPayload -ContentType "application/json"
    Write-Host "  [OK] AI Service da phan tich RAG thanh cong! (Fallback: $($aiRes.is_fallback))" -ForegroundColor Green
    Write-Host "       So linh kien de xuat: $($aiRes.recommended_products.Count)" -ForegroundColor Cyan
    foreach ($p in $aiRes.recommended_products) {
        Write-Host "       + [$($p.category)] $($p.name) - $($p.price) VND" -ForegroundColor DarkCyan
    }
} catch {
    Write-Host "  [INFO] Co the kiem tra truc tiep tren AI Service tai $AI/api/ai/health hoac $GATEWAY/api/ai/chat" -ForegroundColor DarkGray
}

Write-Host "`n======================================================================" -ForegroundColor Cyan
Write-Host "                     HOAN TAT KIEM THU HE THONG                       " -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan
