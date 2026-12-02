import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import useCustomerAddresses from "./useCustomerAddresses";
import useCustomerSession from "./useCustomerSession";

function toShippingInfo(address, customer) {
  if (!address) return null;
  return {
    API: `${process.env.REACT_APP_API_URL}/users/register-individual`,
    email: customer.email,
    username: address.fullName,
    customerType: "individual",
    customerAddressId: address.id,
    address: {
      full_name: address.fullName,
      phone_number: address.phoneNumber,
      street: address.street,
      ward: address.ward,
      district: address.district,
      city: address.city,
      is_default: address.isDefault,
    },
  };
}

export default function useCheckoutShipping(selectedProducts) {
  const customer = useCustomerSession();
  const book = useCustomerAddresses(customer?.token);
  const [guestShipping, setGuestShipping] = useState(null);
  const [selection, setSelection] = useState(null);

  useEffect(() => {
    if (customer) return;
    const saved = Cookies.get("shippingInfo");
    if (!saved) return;
    try {
      const data = JSON.parse(saved);
      const addresses = Array.isArray(data) ? data : [data];
      setGuestShipping(addresses.find((item) => item.address?.is_default) ?? addresses[0] ?? null);
    } catch (error) {
      console.error("Không thể đọc địa chỉ giao hàng từ cookie", error);
    }
  }, [customer, selectedProducts]);

  const selected = customer && (
    book.addresses.find(({ id }) => selection?.token === customer.token && id === selection.id) ??
    book.addresses.find(({ isDefault }) => isDefault) ??
    book.addresses[0]
  );

  function selectAddress(value) {
    if (!customer) {
      setGuestShipping(value);
      return value;
    }
    const address = book.addresses.find(({ id }) => id === value);
    if (!address) return null;
    setSelection({ token: customer.token, id: value });
    return toShippingInfo(address, customer);
  }

  return {
    customer,
    addressBook: customer ? book : undefined,
    shippingInfo: customer ? toShippingInfo(selected, customer) : guestShipping,
    selectAddress,
  };
}
