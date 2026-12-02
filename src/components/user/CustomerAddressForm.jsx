import React, { useEffect, useState } from "react";
import { fetchAddressLocations } from "../../services/addressLocations";

const labelPresets = ["Nhà riêng", "Công ty"];
const fields = [
  ["fullName", "Họ và tên", "text", 100, "name"],
  ["phoneNumber", "Số điện thoại", "tel", 14, "tel"],
  ["street", "Số nhà, tên đường", "text", 255, "street-address"],
];

function useLocations(level, parentId, attempt) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!parentId) return;
    const controller = new AbortController();
    fetchAddressLocations(level, parentId, controller.signal)
      .then((options) => {
        if (!controller.signal.aborted) setResult({ parentId, attempt, options });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ parentId, attempt, options: [], failed: true });
      });
    return () => controller.abort();
  }, [level, parentId, attempt]);

  return result?.parentId === parentId && result?.attempt === attempt ? result : null;
}

function LocationSelect({ title, value, result, disabled, onChange }) {
  const options = result?.options ?? [];

  return (
    <label className="d-block">
      {title}
      <select className="form-select" value={value} required disabled={disabled}
        onChange={(event) => onChange(event.target.value)}>
        <option value="">
          {result?.failed ? "Không tải được danh mục" :
            !disabled && !result ? "Đang tải…" : `Chọn ${title.toLowerCase()}`}
        </option>
        {value && !options.some(({ full_name }) => full_name === value) && (
          <option value={value}>{value}</option>
        )}
        {options.map(({ id, full_name }) => <option key={id} value={full_name}>{full_name}</option>)}
      </select>
    </label>
  );
}

export default function CustomerAddressForm({ address, busy, error, onSave, onCancel }) {
  const initialLabel = address?.label ?? "";
  const [form, setForm] = useState(() => address ? {
    ...address, label: labelPresets.includes(initialLabel) ? "" : initialLabel,
  } : {
    label: "", fullName: "", phoneNumber: "", street: "", city: "", district: "", ward: "", isDefault: false,
  });
  const [labelType, setLabelType] = useState(
    !initialLabel || labelPresets.includes(initialLabel) ? initialLabel : "other"
  );
  const [attempt, setAttempt] = useState(0);
  const cities = useLocations(1, "0", attempt);
  const cityId = cities?.options.find(({ full_name }) => full_name === form.city)?.id;
  const districts = useLocations(2, cityId, attempt);
  const districtId = districts?.options.find(({ full_name }) => full_name === form.district)?.id;
  const wards = useLocations(3, districtId, attempt);
  const failed = cities?.failed || districts?.failed || wards?.failed;
  const [validationError, setValidationError] = useState("");

  const locations = [
    ["Tỉnh/Thành phố", "city", cities, false, { district: "", ward: "" }],
    ["Quận/Huyện", "district", districts, !cityId, { ward: "" }],
    ["Phường/Xã", "ward", wards, !districtId, {}],
  ];

  function submit(event) {
    event.preventDefault();
    const { fullName, phoneNumber, street, city, district, ward, isDefault } = form;
    if (!fullName.trim() || !street.trim() || !city || !district || !ward) {
      setValidationError("Vui lòng điền đầy đủ tên người nhận và địa chỉ.");
      return;
    }
    setValidationError("");
    const label = (labelType === "other" ? form.label : labelType)?.trim();
    const payload = {
      ...(label || address ? { label: label || null } : {}),
      fullName: fullName.trim(),
      phoneNumber: phoneNumber.trim(),
      street: street.trim(),
      city, district, ward,
      ...(isDefault && !address?.isDefault ? { isDefault: true } : {}),
    };
    if (!address) {
      onSave(payload);
      return;
    }

    const changes = Object.entries(payload).filter(([key, value]) => (address[key] ?? null) !== value);
    if (changes.length) onSave(Object.fromEntries(changes));
    else onCancel();
  }

  return (
    <form onSubmit={submit}>
      {(error || validationError) && <div className="alert alert-danger" role="alert">{error || validationError}</div>}
      <fieldset disabled={busy} className="d-flex flex-column gap-3">
        <div className="row g-3">
          <label className="col-sm-6">
            Nhãn (tuỳ chọn)
            <select className="form-select" value={labelType}
              onChange={(event) => setLabelType(event.target.value)}>
              <option value="">Không có nhãn</option>
              {labelPresets.map((label) => <option key={label}>{label}</option>)}
              <option value="other">Khác</option>
            </select>
          </label>
          {labelType === "other" && (
            <label className="col-sm-6">
              Tên nhãn
              <input className="form-control" maxLength={50} value={form.label ?? ""}
                onChange={(event) => setForm({ ...form, label: event.target.value })} />
            </label>
          )}
          {fields.map(([name, title, type, maxLength, autoComplete]) => (
            <label key={name} className={name === "street" ? "col-12" : "col-sm-6"}>
              {title}
              <input className="form-control" type={type} maxLength={maxLength} autoComplete={autoComplete}
                value={form[name]} required onChange={(event) => setForm({ ...form, [name]: event.target.value })} />
            </label>
          ))}
          {locations.map(([title, name, result, disabled, cleared]) => (
            <div className="col-sm-4" key={name}>
              <LocationSelect title={title} value={form[name]} result={result} disabled={disabled}
                onChange={(value) => setForm({ ...form, ...cleared, [name]: value })} />
            </div>
          ))}
        </div>
        {failed && (
          <div className="alert alert-warning mb-0" role="alert">
            Không tải được danh mục tỉnh thành.{" "}
            <button className="btn btn-link p-0" type="button" onClick={() => setAttempt((value) => value + 1)}>Thử lại</button>
          </div>
        )}
        <label className="d-flex align-items-center gap-2">
          <input type="checkbox" className="form-check-input mt-0" checked={form.isDefault}
            disabled={address?.isDefault} onChange={(event) => setForm({ ...form, isDefault: event.target.checked })} />
          Đặt làm địa chỉ mặc định
        </label>
        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Hủy</button>
          <button type="submit" className="btn btn-success">{busy ? "Đang lưu…" : "Lưu địa chỉ"}</button>
        </div>
      </fieldset>
    </form>
  );
}
