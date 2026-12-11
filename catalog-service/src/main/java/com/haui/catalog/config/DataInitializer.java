package com.haui.catalog.config;

import com.haui.catalog.model.Product;
import com.haui.catalog.repository.ReactiveProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

@Slf4j
@Configuration
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final ReactiveProductRepository productRepository;

    @Override
    public void run(String... args) {
        productRepository.count()
                .filter(count -> count == 0)
                .flatMapMany(count -> {
                    log.info("Kho dữ liệu Catalog trống, đang tự động nạp linh kiện mẫu (Data Seeding)...");
                    
                    Product p1 = Product.builder()
                            .sku("CPU-AMD-R5-7600X")
                            .name("CPU AMD Ryzen 5 7600X")
                            .category("CPU")
                            .brand("AMD")
                            .price(new BigDecimal("5790000"))
                            .stock(45)
                            .status("ACTIVE")
                            .attributes(Map.of(
                                    "socket", "AM5",
                                    "cores", 6,
                                    "threads", 12,
                                    "baseClock", "4.7 GHz",
                                    "boostClock", "5.3 GHz",
                                    "tdp", "105W",
                                    "cache", "38MB"
                            ))
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build();

                    Product p2 = Product.builder()
                            .sku("VGA-ASUS-RTX4070S-12G")
                            .name("Card màn hình ASUS Dual GeForce RTX 4070 SUPER 12GB")
                            .category("GPU")
                            .brand("ASUS")
                            .price(new BigDecimal("17490000"))
                            .stock(20)
                            .status("ACTIVE")
                            .attributes(Map.of(
                                    "vram", "12GB GDDR6X",
                                    "busWidth", "192-bit",
                                    "cudaCores", 7168,
                                    "recommendedPsu", "750W",
                                    "interface", "PCIe 4.0"
                            ))
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build();

                    Product p3 = Product.builder()
                            .sku("RAM-CORSAIR-VEN-32G-DDR5")
                            .name("RAM Corsair Vengeance 32GB (2x16GB) DDR5 6000MHz RGB")
                            .category("RAM")
                            .brand("Corsair")
                            .price(new BigDecimal("3150000"))
                            .stock(60)
                            .status("ACTIVE")
                            .attributes(Map.of(
                                    "type", "DDR5",
                                    "capacity", "32GB (2x16GB)",
                                    "bus", "6000MHz",
                                    "casLatency", "CL36",
                                    "rgb", true
                            ))
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build();

                    Product p4 = Product.builder()
                            .sku("SSD-SAMSUNG-990PRO-1TB")
                            .name("Ổ cứng SSD Samsung 990 Pro 1TB M.2 NVMe PCIe Gen 4.0")
                            .category("STORAGE")
                            .brand("Samsung")
                            .price(new BigDecimal("2990000"))
                            .stock(80)
                            .status("ACTIVE")
                            .attributes(Map.of(
                                    "formFactor", "M.2 2280",
                                    "interface", "PCIe Gen 4.0 x4, NVMe 2.0",
                                    "readSpeed", "7450 MB/s",
                                    "writeSpeed", "6900 MB/s"
                            ))
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build();

                    Product p5 = Product.builder()
                            .sku("CPU-INTEL-I3-12100F")
                            .name("CPU Intel Core i3-12100F")
                            .category("CPU")
                            .brand("Intel")
                            .price(new BigDecimal("2190000"))
                            .stock(50)
                            .status("ACTIVE")
                            .attributes(Map.of(
                                    "socket", "LGA1700",
                                    "cores", 4,
                                    "threads", 8,
                                    "baseClock", "3.3 GHz",
                                    "boostClock", "4.3 GHz",
                                    "tdp", "58W"
                            ))
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build();

                    Product p6 = Product.builder()
                            .sku("CPU-INTEL-I5-13400F")
                            .name("CPU Intel Core i5-13400F")
                            .category("CPU")
                            .brand("Intel")
                            .price(new BigDecimal("4890000"))
                            .stock(35)
                            .status("ACTIVE")
                            .attributes(Map.of(
                                    "socket", "LGA1700",
                                    "cores", 10,
                                    "threads", 16,
                                    "baseClock", "2.5 GHz",
                                    "boostClock", "4.6 GHz",
                                    "tdp", "65W"
                            ))
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build();

                    Product p7 = Product.builder()
                            .sku("CPU-INTEL-I7-14700K")
                            .name("CPU Intel Core i7-14700K")
                            .category("CPU")
                            .brand("Intel")
                            .price(new BigDecimal("10490000"))
                            .stock(15)
                            .status("ACTIVE")
                            .attributes(Map.of(
                                    "socket", "LGA1700",
                                    "cores", 20,
                                    "threads", 28,
                                    "baseClock", "3.4 GHz",
                                    "boostClock", "5.6 GHz",
                                    "tdp", "125W"
                            ))
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build();

                    Product p8 = Product.builder()
                            .sku("MAIN-ASUS-H610M-D4")
                            .name("Mainboard ASUS PRIME H610M-K D4")
                            .category("MAINBOARD")
                            .brand("ASUS")
                            .price(new BigDecimal("1890000"))
                            .stock(40)
                            .status("ACTIVE")
                            .attributes(Map.of(
                                    "socket", "LGA1700",
                                    "chipset", "H610",
                                    "ramType", "DDR4",
                                    "formFactor", "mATX"
                            ))
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build();

                    Product p9 = Product.builder()
                            .sku("MAIN-ASUS-B760M-D5")
                            .name("Mainboard ASUS TUF GAMING B760M-PLUS WIFI II")
                            .category("MAINBOARD")
                            .brand("ASUS")
                            .price(new BigDecimal("4290000"))
                            .stock(25)
                            .status("ACTIVE")
                            .attributes(Map.of(
                                    "socket", "LGA1700",
                                    "chipset", "B760",
                                    "ramType", "DDR5",
                                    "formFactor", "mATX"
                            ))
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build();

                    Product p10 = Product.builder()
                            .sku("MAIN-MSI-B650M-P")
                            .name("Mainboard MSI PRO B650M-P")
                            .category("MAINBOARD")
                            .brand("MSI")
                            .price(new BigDecimal("3590000"))
                            .stock(30)
                            .status("ACTIVE")
                            .attributes(Map.of(
                                    "socket", "AM5",
                                    "chipset", "B650",
                                    "ramType", "DDR5",
                                    "formFactor", "mATX"
                            ))
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build();

                    Product p11 = Product.builder()
                            .sku("VGA-MSI-RTX4060-8G")
                            .name("Card màn hình MSI GeForce RTX 4060 VENTUS 2X BLACK 8GB OC")
                            .category("GPU")
                            .brand("MSI")
                            .price(new BigDecimal("7990000"))
                            .stock(30)
                            .status("ACTIVE")
                            .attributes(Map.of(
                                    "vram", "8GB GDDR6",
                                    "busWidth", "128-bit",
                                    "recommendedPsu", "550W",
                                    "interface", "PCIe 4.0"
                            ))
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build();

                    Product p12 = Product.builder()
                            .sku("VGA-GIGA-RX6600-8G")
                            .name("Card màn hình Gigabyte Radeon RX 6600 EAGLE 8GB")
                            .category("GPU")
                            .brand("Gigabyte")
                            .price(new BigDecimal("5390000"))
                            .stock(22)
                            .status("ACTIVE")
                            .attributes(Map.of(
                                    "vram", "8GB GDDR6",
                                    "busWidth", "128-bit",
                                    "recommendedPsu", "500W",
                                    "interface", "PCIe 4.0"
                            ))
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build();

                    Product p13 = Product.builder()
                            .sku("RAM-KINGSTON-16G-DDR4")
                            .name("RAM Kingston Fury Beast 16GB (2x8GB) DDR4 3200MHz")
                            .category("RAM")
                            .brand("Kingston")
                            .price(new BigDecimal("990000"))
                            .stock(70)
                            .status("ACTIVE")
                            .attributes(Map.of(
                                    "type", "DDR4",
                                    "capacity", "16GB (2x8GB)",
                                    "bus", "3200MHz"
                            ))
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build();

                    Product p14 = Product.builder()
                            .sku("SSD-KINGSTON-NV2-500G")
                            .name("Ổ cứng SSD Kingston NV2 500GB M.2 NVMe PCIe Gen 4.0")
                            .category("STORAGE")
                            .brand("Kingston")
                            .price(new BigDecimal("990000"))
                            .stock(90)
                            .status("ACTIVE")
                            .attributes(Map.of(
                                    "formFactor", "M.2 2280",
                                    "interface", "PCIe Gen 4.0 x4",
                                    "readSpeed", "3500 MB/s"
                            ))
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build();

                    Product p15 = Product.builder()
                            .sku("PSU-DEEPCOOL-PK650D")
                            .name("Nguồn máy tính DeepCool PK650D 650W 80 Plus Bronze")
                            .category("PSU")
                            .brand("DeepCool")
                            .price(new BigDecimal("1290000"))
                            .stock(55)
                            .status("ACTIVE")
                            .attributes(Map.of(
                                    "watt", 650,
                                    "efficiency", "80 Plus Bronze"
                            ))
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build();

                    Product p16 = Product.builder()
                            .sku("PSU-CORSAIR-RM750E")
                            .name("Nguồn máy tính Corsair RM750e 750W 80 Plus Gold Full Modular")
                            .category("PSU")
                            .brand("Corsair")
                            .price(new BigDecimal("2690000"))
                            .stock(25)
                            .status("ACTIVE")
                            .attributes(Map.of(
                                    "watt", 750,
                                    "efficiency", "80 Plus Gold"
                            ))
                            .createdAt(Instant.now())
                            .updatedAt(Instant.now())
                            .build();

                    return productRepository.saveAll(List.of(
                            p1, p2, p3, p4, p5, p6, p7, p8,
                            p9, p10, p11, p12, p13, p14, p15, p16
                    ));
                })
                .thenMany(productRepository.findAll()
                        .filter(p -> p.getImageUrl() == null || p.getImageUrl().isBlank())
                        .flatMap(p -> {
                            p.setImageUrl("/images/products/" + p.getSku() + ".svg");
                            p.setUpdatedAt(Instant.now());
                            return productRepository.save(p);
                        }))
                .doOnComplete(() -> log.info("Nạp dữ liệu Catalog mẫu và đồng bộ imageUrl thành công!"))
                .subscribe();
    }
}
