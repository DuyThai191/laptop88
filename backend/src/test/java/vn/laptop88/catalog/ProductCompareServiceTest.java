package vn.laptop88.catalog;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import vn.laptop88.catalog.dto.CompareSpecRowDTO;
import vn.laptop88.catalog.dto.CompareSuggestionDTO;
import vn.laptop88.catalog.dto.ProductCompareResponseDTO;
import vn.laptop88.promotion.Promotion;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductCompareServiceTest {

    @Mock
    private ProductRepository productRepository;

    private ProductCompareService service;

    private ParentCategory laptopParent;
    private ParentCategory accessoryParent;
    private Category gamingCat;
    private Category officeCat;
    private Category macbookCat;
    private Category mouseCat;
    private Category keyboardCat;

    @BeforeEach
    void setUp() {
        service = new ProductCompareService(productRepository);

        laptopParent = new ParentCategory(1L, "Máy tính xách tay", new ArrayList<>());
        accessoryParent = new ParentCategory(6L, "Phụ kiện máy tính", new ArrayList<>());

        gamingCat = new Category(102L, "Laptop Gaming", laptopParent);
        officeCat = new Category(103L, "Laptop Văn phòng", laptopParent);
        macbookCat = new Category(603L, "Macbook", laptopParent);
        mouseCat = new Category(601L, "Chuột máy tính", accessoryParent);
        keyboardCat = new Category(602L, "Bàn phím cơ", accessoryParent);
    }

    @Test
    void compareProducts_laptopGamingAndOffice_sameLaptopGroup_succeedsWithOrderedSpecs() {
        Product gaming = buildProduct(4L, "Lenovo LOQ 15", gamingCat, "ACTIVE", 5,
                new BigDecimal("26990000"), new BigDecimal("25990000"));
        gaming.setSpecs(List.of(
                new ProductSpec(gaming, "Screen", "15.6 inch FHD 144Hz", null),
                new ProductSpec(gaming, "RAM", "16GB DDR5", null),
                new ProductSpec(gaming, "GPU", "RTX 4050 6GB", null),
                new ProductSpec(gaming, "CPU", "Core i5-12450H", null)
        ));

        Product office = buildProduct(1L, "Dell 15", officeCat, "ACTIVE", 10,
                new BigDecimal("17990000"), new BigDecimal("16990000"));
        office.setSpecs(List.of(
                new ProductSpec(office, "CPU", "Core i5-1334U", null),
                new ProductSpec(office, "Ổ cứng", "512GB SSD NVMe", null),
                new ProductSpec(office, "Màn hình", "15.6 inch FHD", null),
                new ProductSpec(office, "Pin", "   ", null) // blank -> must be hidden when both empty
        ));

        when(productRepository.findAllByIdWithCategory(List.of(4L, 1L)))
                .thenReturn(List.of(office, gaming)); // intentionally reversed to verify order preservation

        ProductCompareResponseDTO resp = service.compareProducts(List.of(4L, 1L));

        assertEquals("LAPTOP", resp.getCompareGroup());
        assertEquals("Laptop", resp.getCompareGroupLabel());
        assertEquals(2, resp.getProducts().size());
        assertEquals(4L, resp.getProducts().get(0).getId());
        assertEquals(1L, resp.getProducts().get(1).getId());

        // Priority order: CPU -> Card đồ họa (GPU) -> RAM -> Ổ cứng -> Màn hình (Pin blank hidden)
        List<String> rowNames = resp.getSpecRows().stream().map(CompareSpecRowDTO::getName).toList();
        assertEquals(List.of("CPU", "Card đồ họa (GPU)", "RAM", "Ổ cứng", "Màn hình"), rowNames);

        // GPU only present on gaming -> second value is null
        assertEquals("RTX 4050 6GB", resp.getSpecRows().get(1).getValues().get(0));
        assertNull(resp.getSpecRows().get(1).getValues().get(1));

        // Ổ cứng only present on office -> first value is null
        assertNull(resp.getSpecRows().get(3).getValues().get(0));
        assertEquals("512GB SSD NVMe", resp.getSpecRows().get(3).getValues().get(1));
    }

    @Test
    void compareProducts_laptopAndMacbook_sameLaptopGroup_succeeds() {
        Product office = buildProduct(1L, "Dell 15", officeCat, "ACTIVE", 10,
                new BigDecimal("18000000"), new BigDecimal("17000000"));
        Product mac = buildProduct(15L, "MacBook Air M3", macbookCat, "ACTIVE", 8,
                new BigDecimal("31990000"), new BigDecimal("28990000"));

        when(productRepository.findAllByIdWithCategory(List.of(1L, 15L)))
                .thenReturn(List.of(office, mac));

        ProductCompareResponseDTO resp = service.compareProducts(List.of(1L, 15L));
        assertEquals("LAPTOP", resp.getCompareGroup());
        assertEquals(2, resp.getProducts().size());
    }

    @Test
    void compareProducts_sameLeafCategory_mouseAndMouse_succeeds() {
        Product m1 = buildProduct(14L, "Logitech MX Master 3S", mouseCat, "ACTIVE", 20,
                new BigDecimal("2790000"), new BigDecimal("2390000"));
        m1.setSpecs(List.of(
                new ProductSpec(m1, "DPI", "8000 DPI", null),
                new ProductSpec(m1, "Kết nối", "Bluetooth / USB", null)
        ));

        Product m2 = buildProduct(19L, "Logitech G Pro X", mouseCat, "ACTIVE", 15,
                new BigDecimal("3990000"), new BigDecimal("3490000"));
        m2.setSpecs(List.of(
                new ProductSpec(m2, "DPI", "32000 DPI", null),
                new ProductSpec(m2, "Trọng lượng", "60g", null)
        ));

        when(productRepository.findAllByIdWithCategory(List.of(14L, 19L)))
                .thenReturn(List.of(m1, m2));

        ProductCompareResponseDTO resp = service.compareProducts(List.of(14L, 19L));
        assertEquals("CATEGORY:601", resp.getCompareGroup());
        assertEquals("Chuột máy tính", resp.getCompareGroupLabel());
        assertEquals(3, resp.getSpecRows().size());
    }

    @Test
    void compareProducts_differentGroup_laptopAndMouse_throwsR2BadRequest() {
        Product laptop = buildProduct(1L, "Dell 15", officeCat, "ACTIVE", 10,
                new BigDecimal("17990000"), new BigDecimal("16990000"));
        Product mouse = buildProduct(14L, "Chuột HP Z3700", mouseCat, "ACTIVE", 20,
                new BigDecimal("599000"), new BigDecimal("299000"));

        when(productRepository.findAllByIdWithCategory(List.of(1L, 14L)))
                .thenReturn(List.of(laptop, mouse));

        CompareException ex = assertThrows(CompareException.class,
                () -> service.compareProducts(List.of(1L, 14L)));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        assertEquals("COMPARE_GROUP_MISMATCH", ex.getCode());
        assertEquals("Chỉ có thể so sánh các sản phẩm cùng loại", ex.getMessage());
    }

    @Test
    void compareProducts_differentAccessoryLeafCategories_mouseAndKeyboard_throwsR2BadRequest() {
        Product mouse = buildProduct(14L, "Chuột HP Z3700", mouseCat, "ACTIVE", 20,
                new BigDecimal("599000"), new BigDecimal("299000"));
        Product kb = buildProduct(50L, "Keychron K2 Pro", keyboardCat, "ACTIVE", 10,
                new BigDecimal("2690000"), new BigDecimal("2390000"));

        when(productRepository.findAllByIdWithCategory(List.of(14L, 50L)))
                .thenReturn(List.of(mouse, kb));

        CompareException ex = assertThrows(CompareException.class,
                () -> service.compareProducts(List.of(14L, 50L)));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        assertEquals("COMPARE_GROUP_MISMATCH", ex.getCode());
        assertEquals("Chỉ có thể so sánh các sản phẩm cùng loại", ex.getMessage());
    }

    @Test
    void compareProducts_duplicateIds_throwsBadRequest() {
        CompareException ex = assertThrows(CompareException.class,
                () -> service.compareProducts(List.of(1L, 1L)));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        assertEquals("DUPLICATE_COMPARE_PRODUCT", ex.getCode());
    }

    @Test
    void compareProducts_hiddenProductInSameGroup_returnsOkWithHiddenStatus() {
        Product active = buildProduct(1L, "Dell 15", officeCat, "ACTIVE", 10,
                new BigDecimal("17990000"), new BigDecimal("16990000"));
        Product hidden = buildProduct(8L, "Dell cũ đã ẩn", officeCat, "HIDDEN", 0,
                new BigDecimal("18000000"), new BigDecimal("16500000"));

        when(productRepository.findAllByIdWithCategory(List.of(1L, 8L)))
                .thenReturn(List.of(active, hidden));

        ProductCompareResponseDTO resp = service.compareProducts(List.of(1L, 8L));
        assertEquals(2, resp.getProducts().size());
        assertEquals("ACTIVE", resp.getProducts().get(0).getStatus());
        assertEquals("HIDDEN", resp.getProducts().get(1).getStatus());
    }

    @Test
    void compareProducts_missingId_throwsNotFound() {
        Product active = buildProduct(1L, "Dell 15", officeCat, "ACTIVE", 10,
                new BigDecimal("17990000"), new BigDecimal("16990000"));
        when(productRepository.findAllByIdWithCategory(List.of(1L, 9999L)))
                .thenReturn(List.of(active));

        CompareException ex = assertThrows(CompareException.class,
                () -> service.compareProducts(List.of(1L, 9999L)));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
        assertEquals("PRODUCT_NOT_FOUND", ex.getCode());
    }

    @Test
    void compareProducts_oneId_throwsBadRequest() {
        CompareException ex = assertThrows(CompareException.class,
                () -> service.compareProducts(List.of(1L)));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        assertEquals("INVALID_COMPARE_COUNT", ex.getCode());
    }

    @Test
    void compareProducts_threeIds_throwsBadRequest() {
        CompareException ex = assertThrows(CompareException.class,
                () -> service.compareProducts(List.of(1L, 2L, 3L)));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        assertEquals("COMPARE_LIMIT_EXCEEDED", ex.getCode());
        assertEquals("Chỉ có thể so sánh tối đa 2 sản phẩm. Hãy xóa một sản phẩm khỏi khung so sánh.", ex.getMessage());
    }

    @Test
    void compareProducts_usesPromotionalPriceWhenActivePromotionExists() {
        Product p1 = buildProduct(1L, "Dell 15", officeCat, "ACTIVE", 10,
                new BigDecimal("20000000"), new BigDecimal("18000000"));
        Promotion promo = new Promotion();
        promo.setName("Sale 10%");
        promo.setDiscountPercent(10);
        promo.setStartDate(LocalDateTime.now().minusDays(1));
        promo.setEndDate(LocalDateTime.now().plusDays(1));
        p1.setPromotions(List.of(promo));

        Product p2 = buildProduct(2L, "HP 15", officeCat, "ACTIVE", 5,
                new BigDecimal("17000000"), new BigDecimal("16000000"));

        when(productRepository.findAllByIdWithCategory(List.of(1L, 2L)))
                .thenReturn(List.of(p1, p2));

        ProductCompareResponseDTO resp = service.compareProducts(List.of(1L, 2L));
        assertEquals(new BigDecimal("16200000"), resp.getProducts().get(0).getPrice());
        assertEquals(new BigDecimal("18000000"), resp.getProducts().get(0).getBasePrice());
        assertEquals(new BigDecimal("16000000"), resp.getProducts().get(1).getPrice());
    }

    @Test
    void getSuggestions_filtersSameGroupActiveExcludesBaseAccentInsensitiveMax8() {
        Product base = buildProduct(1L, "Dell Latitude 3440", officeCat, "ACTIVE", 10,
                new BigDecimal("20000000"), new BigDecimal("18000000"));

        List<Product> pool = new ArrayList<>();
        pool.add(base); // must be excluded
        pool.add(buildProduct(100L, "Chuột không dây Logitech", mouseCat, "ACTIVE", 10,
                new BigDecimal("1000000"), new BigDecimal("900000"))); // different group -> excluded
        pool.add(buildProduct(101L, "Laptop Đồ Họa Ẩn", gamingCat, "HIDDEN", 5,
                new BigDecimal("30000000"), new BigDecimal("28000000"))); // HIDDEN -> excluded

        // Add 10 matching laptops with Vietnamese accents to verify accent-insensitive + max 8 cap
        for (long i = 10; i < 20; i++) {
            pool.add(buildProduct(i, "Laptop Đồ Họa Pro " + i, gamingCat, "ACTIVE", 5,
                    new BigDecimal("25000000"), new BigDecimal("22000000")));
        }

        when(productRepository.findById(1L)).thenReturn(Optional.of(base));
        when(productRepository.findAllActiveWithCategory()).thenReturn(pool);

        List<CompareSuggestionDTO> suggestions = service.getSuggestions(1L, "do hoa", 20);

        assertEquals(8, suggestions.size());
        assertTrue(suggestions.stream().noneMatch(s -> s.getId().equals(1L)));
        assertTrue(suggestions.stream().allMatch(s -> "LAPTOP".equals(s.getCompareGroup())));
    }

    @Test
    void getSuggestions_unmatchedKeyword_returnsEmptyList() {
        Product base = buildProduct(1L, "Dell Latitude 3440", officeCat, "ACTIVE", 10,
                new BigDecimal("20000000"), new BigDecimal("18000000"));
        Product other = buildProduct(2L, "Asus Vivobook 15", officeCat, "ACTIVE", 10,
                new BigDecimal("18000000"), new BigDecimal("16000000"));

        when(productRepository.findById(1L)).thenReturn(Optional.of(base));
        when(productRepository.findAllActiveWithCategory()).thenReturn(List.of(base, other));

        List<CompareSuggestionDTO> suggestions = service.getSuggestions(1L, "khongtonTaiXYZ", 8);
        assertTrue(suggestions.isEmpty());
    }

    private Product buildProduct(Long id, String name, Category cat, String status, int stock,
                                 BigDecimal originalPrice, BigDecimal price) {
        Product p = new Product();
        p.setId(id);
        p.setName(name);
        p.setSlug("slug-" + id);
        p.setCategory(cat);
        p.setStatus(status);
        p.setColors(new ArrayList<>(List.of(new ProductColor(p, "Mặc định", stock))));
        p.setOriginalPrice(originalPrice);
        p.setPrice(price);
        p.setBrand("Brand");
        p.setDescription("Giới thiệu <b>sản phẩm</b> " + name);
        p.setImages(List.of(new ProductImage(p, "/images/products/p-" + id + ".png")));
        p.setSpecs(new ArrayList<>());
        p.setPromotions(new ArrayList<>());
        return p;
    }
}
