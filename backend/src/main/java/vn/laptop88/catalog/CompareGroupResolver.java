package vn.laptop88.catalog;

import vn.laptop88.catalog.dto.CompareSpecRowDTO;

import java.text.Normalizer;
import java.util.*;

/**
 * Xác định nhóm so sánh (không viết cứng ID danh mục) và sắp xếp thông số kỹ thuật theo ưu tiên từng nhóm.
 */
public final class CompareGroupResolver {

    public static final String GROUP_LAPTOP = "LAPTOP";
    public static final String LABEL_LAPTOP = "Laptop";

    private static final String LAPTOP_PARENT_NORMALIZED = "may tinh xach tay";

    private record SpecSlot(String displayLabel, List<String> aliases) {}

    private static final List<SpecSlot> LAPTOP_PRIORITY_SLOTS = List.of(
            new SpecSlot("CPU", List.of("cpu", "vi xu ly", "bo vi xu ly", "chip")),
            new SpecSlot("Card đồ họa (GPU)", List.of("gpu", "card do hoa", "card man hinh", "vga")),
            new SpecSlot("RAM", List.of("ram", "bo nho trong", "bo nho ram")),
            new SpecSlot("Ổ cứng", List.of("o cung", "storage", "ssd", "hdd", "luu tru")),
            new SpecSlot("Màn hình", List.of("man hinh", "screen", "display")),
            new SpecSlot("Độ phân giải", List.of("do phan giai", "resolution")),
            new SpecSlot("Tần số quét", List.of("tan so quet", "refresh rate")),
            new SpecSlot("Pin", List.of("pin", "battery", "dung luong pin")),
            new SpecSlot("Trọng lượng", List.of("trong luong", "can nang", "weight")),
            new SpecSlot("Cổng kết nối", List.of("cong ket noi", "cong giao tiep", "ports")),
            new SpecSlot("Hệ điều hành", List.of("he dieu hanh", "os"))
    );

    private static final List<SpecSlot> GENERIC_PRIORITY_SLOTS = List.of(
            new SpecSlot("Kết nối", List.of("ket noi", "kieu ket noi", "chuan giao tiep")),
            new SpecSlot("Dung lượng", List.of("dung luong")),
            new SpecSlot("Tốc độ", List.of("toc do bus", "toc do doc", "toc do ghi", "xung nhip toi da")),
            new SpecSlot("DPI", List.of("dpi")),
            new SpecSlot("Layout", List.of("layout")),
            new SpecSlot("Switch", List.of("switch")),
            new SpecSlot("Pin", List.of("pin")),
            new SpecSlot("Trọng lượng", List.of("trong luong"))
    );

    public record CompareGroup(String key, String label) {}

    private CompareGroupResolver() {
    }

    public static CompareGroup resolve(Category category) {
        if (category == null) {
            return new CompareGroup("UNKNOWN", "Sản phẩm");
        }
        String parentNorm = category.getParentCategory() != null
                ? normalizeText(category.getParentCategory().getName())
                : "";
        String catNorm = normalizeText(category.getName());

        boolean isLaptopGroup = parentNorm.equals(LAPTOP_PARENT_NORMALIZED)
                || parentNorm.contains("laptop")
                || catNorm.contains("laptop")
                || catNorm.contains("macbook");

        if (isLaptopGroup) {
            return new CompareGroup(GROUP_LAPTOP, LABEL_LAPTOP);
        }

        String key = "CATEGORY:" + (category.getId() != null ? category.getId() : catNorm);
        String label = (category.getName() != null && !category.getName().isBlank())
                ? category.getName().trim()
                : "Sản phẩm";
        return new CompareGroup(key, label);
    }

    public static String normalizeText(String input) {
        if (input == null) {
            return "";
        }
        String decomposed = Normalizer.normalize(input, Normalizer.Form.NFD);
        String withoutDiacritics = decomposed
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .replace('đ', 'd')
                .replace('Đ', 'd');
        return withoutDiacritics.toLowerCase(Locale.ROOT).trim().replaceAll("\\s+", " ");
    }

    /**
     * Hợp thông số của 2 sản phẩm theo thứ tự ưu tiên của nhóm, ẩn các hàng mà cả hai đều trống.
     */
    public static List<CompareSpecRowDTO> buildAlignedSpecRows(String compareGroup, Product first, Product second) {
        Map<String, SpecEntry> map1 = toNormalizedSpecMap(first != null ? first.getSpecs() : List.of());
        Map<String, SpecEntry> map2 = toNormalizedSpecMap(second != null ? second.getSpecs() : List.of());

        Set<String> consumed1 = new HashSet<>();
        Set<String> consumed2 = new HashSet<>();
        List<CompareSpecRowDTO> rows = new ArrayList<>();

        List<SpecSlot> prioritySlots = GROUP_LAPTOP.equals(compareGroup)
                ? LAPTOP_PRIORITY_SLOTS
                : GENERIC_PRIORITY_SLOTS;

        for (SpecSlot slot : prioritySlots) {
            String key1 = findMatchingKey(map1, consumed1, slot.aliases());
            String key2 = findMatchingKey(map2, consumed2, slot.aliases());
            String val1 = key1 != null ? map1.get(key1).value() : null;
            String val2 = key2 != null ? map2.get(key2).value() : null;
            if (isNonBlank(val1) || isNonBlank(val2)) {
                if (key1 != null) consumed1.add(key1);
                if (key2 != null) consumed2.add(key2);
                rows.add(new CompareSpecRowDTO(slot.displayLabel(), Arrays.asList(cleanValue(val1), cleanValue(val2))));
            }
        }

        // Các thông số còn lại (giữ nguyên thứ tự xuất hiện của SP1 rồi SP2)
        LinkedHashSet<String> remainingKeys = new LinkedHashSet<>();
        for (String k : map1.keySet()) {
            if (!consumed1.contains(k)) remainingKeys.add(k);
        }
        for (String k : map2.keySet()) {
            if (!consumed2.contains(k)) remainingKeys.add(k);
        }

        for (String normKey : remainingKeys) {
            SpecEntry e1 = !consumed1.contains(normKey) ? map1.get(normKey) : null;
            SpecEntry e2 = !consumed2.contains(normKey) ? map2.get(normKey) : null;
            String val1 = e1 != null ? e1.value() : null;
            String val2 = e2 != null ? e2.value() : null;
            if (isNonBlank(val1) || isNonBlank(val2)) {
                String label = e1 != null ? e1.originalName() : e2.originalName();
                rows.add(new CompareSpecRowDTO(label, Arrays.asList(cleanValue(val1), cleanValue(val2))));
            }
        }

        return rows;
    }

    private record SpecEntry(String originalName, String value) {}

    private static Map<String, SpecEntry> toNormalizedSpecMap(List<ProductSpec> specs) {
        Map<String, SpecEntry> map = new LinkedHashMap<>();
        if (specs == null) {
            return map;
        }
        for (ProductSpec spec : specs) {
            if (spec == null || !isNonBlank(spec.getName()) || !isNonBlank(spec.getValue())) {
                continue;
            }
            String normKey = normalizeText(spec.getName());
            map.putIfAbsent(normKey, new SpecEntry(spec.getName().trim(), spec.getValue().trim()));
        }
        return map;
    }

    private static String findMatchingKey(Map<String, SpecEntry> map, Set<String> consumed, List<String> aliases) {
        for (String alias : aliases) {
            if (map.containsKey(alias) && !consumed.contains(alias)) {
                return alias;
            }
        }
        return null;
    }

    private static boolean isNonBlank(String s) {
        return s != null && !s.trim().isEmpty();
    }

    private static String cleanValue(String s) {
        return isNonBlank(s) ? s.trim() : null;
    }
}
