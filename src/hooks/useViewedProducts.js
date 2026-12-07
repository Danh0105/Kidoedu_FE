import { useEffect, useState } from "react";
import { fetchViewedProducts } from "../services/Product";

export default function useViewedProducts() {
    const [viewed, setViewed] = useState([]);

    useEffect(() => {
        const controller = new AbortController();
        fetchViewedProducts(undefined, controller.signal)
            .then((products) => {
                if (!controller.signal.aborted) setViewed(products);
            })
            .catch(() => { });
        return () => controller.abort();
    }, []);

    return viewed;
}
