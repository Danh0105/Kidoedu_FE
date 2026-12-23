import React from "react";
import { Link } from "react-router-dom";
import { groupHref, useCategoryGroups } from "./categoryGroups";

/** Lưới thẻ nhóm danh mục. `limit`: số danh mục tối đa trên mỗi thẻ, phần còn lại gộp thành "+N".
 *  Chỉ gắn id (đích của #hash) khi hiện đủ, tránh trùng id lúc menu mở trên /danh-muc. */
export default function CategoryGroupCards({ limit = Infinity }) {
    const groups = useCategoryGroups();
    return (
        <ul className="ks-groups">
            {groups.map((g, i) => (
                <li key={g.key} id={limit === Infinity ? g.key : undefined} className={g.badge ? "ks-group is-featured" : "ks-group"}>
                    <div className="ks-group-head">
                        <span className={`ks-group-no ks-tone-${i % 5}`} aria-hidden="true">{i + 1}</span>
                        <div><h3>{g.name}</h3><p>{g.sub}</p></div>
                        {g.badge && <span className="ks-group-badge">{g.badge}</span>}
                    </div>
                    <div className="ks-group-chips">
                        {g.items.slice(0, limit).map((c) => <Link key={c.id} to={c.to}>{c.name}</Link>)}
                        {g.items.length > limit && (
                            <Link to={groupHref(g.key)} aria-label={`Xem thêm ${g.items.length - limit} danh mục ${g.name}`}>
                                +{g.items.length - limit}
                            </Link>
                        )}
                    </div>
                </li>
            ))}
        </ul>
    );
}
