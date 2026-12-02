import React from "react";
import { Navigate } from "react-router-dom";
import CustomerAddressBook from "../../components/user/CustomerAddressBook";
import useCustomerAddresses from "../../hooks/useCustomerAddresses";
import useCustomerSession from "../../hooks/useCustomerSession";

export default function AddressBook() {
  const customer = useCustomerSession();
  const book = useCustomerAddresses(customer?.token);

  if (!customer) return <Navigate to="/login" replace />;

  return (
    <main className="container py-4">
      <h1 className="h3 mb-3">Sổ địa chỉ</h1>
      <CustomerAddressBook key={customer.token} book={book} />
    </main>
  );
}
