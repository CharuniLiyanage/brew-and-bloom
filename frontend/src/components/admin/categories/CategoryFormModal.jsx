
import AdminEntityForm from "../AdminEntityForm";

import {
  nameField,
  descriptionField,
  imageField,
  orderField,
  activeField,
} from "../AdminManagementUI";

const categoryFields = [
  {
    ...nameField(100),
    label: "Category Name",
    placeholder: "e.g. Hot Coffee",
  },
  {
    ...descriptionField(2000),
    placeholder: "Describe this menu category...",
  },
  {
    ...imageField,
    label: "Category Image",
  },
  {
    ...orderField,
    help: "Lower numbers appear first in the menu.",
  },
  {
    ...activeField,
    label: "Active Category",
    help:
      "Inactive categories and their products " +
      "are hidden from the public menu.",
  },
];

export default function CategoryFormModal({
  category = null,
  onClose,
  onSubmit,
}) {
  return (
    <AdminEntityForm
      title={
        category
          ? "Edit Category"
          : "Add Category"
      }
      description={
        category
          ? "Update category details and visibility."
          : "Create a new category for your coffee shop menu."
      }
      fields={categoryFields}
      initialValues={category || {}}
      imageType="CATEGORY"
      onSubmit={onSubmit}
      onClose={onClose}
    />
  );
}
