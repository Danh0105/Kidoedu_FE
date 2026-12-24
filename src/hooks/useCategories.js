import { useEffect, useState } from "react";
import { fetchCategoriesApi } from "../services/Category";
import { normalizeCategories } from "../components/user/shop/shopUtils";

// Header, trang chủ và trang danh mục đều cần danh mục: chỉ gọi API một lần.
let cache = null;
let pending = null;

export function loadCategories() {
    if (cache) return Promise.resolve(cache);
    if (!pending) {
        pending = fetchCategoriesApi()
            .then((data) => (cache = normalizeCategories(data)))
            .catch((err) => { pending = null; throw err; });
    }
    return pending;
}

const EMPTY = normalizeCategories([]);

export function useCategories() {
    const [state, setState] = useState(cache ?? EMPTY);
    useEffect(() => {
        let active = true;
        loadCategories().then((c) => active && setState(c)).catch(() => { });
        return () => { active = false; };
    }, []);
    return state;
}
