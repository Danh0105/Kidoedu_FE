import { useMemo } from "react";
import { Boxes, BookOpen, Bot, GraduationCap, House, LayoutGrid, Sun } from "lucide-react";
import { useCategories } from "../../../hooks/useCategories";
import { slugify } from "./shopUtils";

/**
 * Gom danh mục gốc từ BE thành các nhóm hiển thị trên menu, trang chủ và /danh-muc.
 * `match` so với tên danh mục gốc (đã bỏ dấu); thứ tự trong `match` là thứ tự hiển thị.
 */
const GROUPS = [
    { key: "dien-mat-troi", name: "Điện năng lượng mặt trời", sub: "Điện mặt trời", icon: Sun, match: [/mat troi/] },
    {
        key: "stem-cong-nghe", name: "STEM và công nghệ", sub: "Dạy và học", icon: Bot,
        match: [/^stem/, /^robot/, /^tablet/, /^laptop/, /^may ban/, /^tivi/, /^dien thoai/, /cong nghe/],
    },
    {
        key: "ve-sinh-gia-dung", name: "Vệ sinh & đồ gia dụng", sub: "Vận hành trường học", icon: House,
        match: [/ve sinh/, /gia dung/, /^ban ghe/, /van phong pham/, /^may lanh/, /^vat tu/],
    },
    { key: "sach-tai-lieu", name: "Sách & tài liệu", sub: "Hàng vật lý", icon: BookOpen, match: [/^sach/, /^tai lieu/] },
    { key: "khoa-hoc", name: "Khóa học & ngôn ngữ", sub: "Hàng số, không cần giao", icon: GraduationCap, match: [/^khoa hoc/] },
    {
        key: "giai-phap", name: "Giải pháp trọn gói", sub: "Tư vấn theo nhu cầu", icon: Boxes, badge: "Mới", match: [],
        items: [{ id: "bao-gia", name: "Nhận báo giá", to: "/quotation" }],
    },
];
// Danh mục mới tạo trong admin mà chưa thuộc nhóm nào vẫn phải hiện ra
const OTHER = { key: "khac", name: "Danh mục khác", sub: "Sản phẩm khác", icon: LayoutGrid };

export const groupHref = (key) => `/danh-muc#${key}`;
const groupStoreHref = (key) => `/store?group=${key}`;

const toItem = (c) => ({ id: c.id, name: c.name.trim(), to: `/store?cat=${encodeURIComponent(c.id)}` });

export function groupCategories(roots) {
    const buckets = GROUPS.map(() => []);
    const rest = [];
    for (const root of roots) {
        const slug = slugify(root.name).trim();
        const index = GROUPS.findIndex((g) => g.match.some((re) => re.test(slug)));
        if (index < 0) rest.push(root);
        else buckets[index].push({ root, order: GROUPS[index].match.findIndex((re) => re.test(slug)) });
    }
    buckets.forEach((b) => b.sort((x, y) => x.order - y.order));
    const itemsOf = (list) => [...list, ...list.flatMap((r) => r.children)].map(toItem);
    const groups = GROUPS.map(({ match, items, ...group }, i) => ({
        ...group,
        to: items ? items[0].to : groupStoreHref(group.key),
        rootIds: buckets[i].map((x) => x.root.id),
        items: items ?? itemsOf(buckets[i].map((x) => x.root)),
    }));
    if (rest.length) groups.push({ ...OTHER, to: groupStoreHref(OTHER.key), rootIds: rest.map((r) => r.id), items: itemsOf(rest) });
    // Khi danh mục đã tải xong thì bỏ nhóm không có gì để bấm
    return roots.length ? groups.filter((g) => g.items.length) : groups;
}

export function useCategoryGroups() {
    const { roots } = useCategories();
    return useMemo(() => groupCategories(roots), [roots]);
}
