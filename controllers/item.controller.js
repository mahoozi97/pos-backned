const createHttpError = require("http-errors");
const Item = require("../models/Item");

const addItem = async (req, res, next) => {
  try {
    const { name, price, categoryId } = req.body;

    if (!name || !price || !categoryId) {
      const error = createHttpError(400, "All fields are required!");
      return next(error);
    }

    if (typeof price !== "number" || isNaN(price) || price <= 0) {
      const error = createHttpError(400, "Please enter a valid amount!");
      return next(error);
    }

    const newItem = await Item.create({
      name: name,
      price: price,
      category: categoryId,
    });

    if (!newItem) {
      const error = createHttpError(400, "Failed to add item!");
      return next(error);
    }
    res
      .status(201)
      .json({ success: true, message: "Item created!", data: newItem });
  } catch (error) {
    next(error);
  }
};

const getItems = async (req, res, next) => {
  try {
    const { categoryId } = req.query;

    const filter = {};

    if (categoryId) {
      filter.category = categoryId;
    }
    // .sort({ categoryId: -1 });
    const items = await Item.find(filter);

    if (!items) {
      const error = createHttpError(404, "Items not found");
      return next(error);
    }

    res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

const getItemsByCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;

    if (!categoryId) {
      const error = createHttpError(400, "Select Category!");
      return next(error);
    }

    const items = await Item.find({ category: categoryId });

    if (!items) {
      const error = createHttpError(404, "Items not found");
      return next(error);
    }

    res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

const updateItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const { name, price, categoryId } = req.body;

    if (!name || !price || !categoryId) {
      const error = createHttpError(400, "All fields are required!");
      return next(error);
    }

    if (typeof price !== "number" || isNaN(price) || price <= 0) {
      const error = createHttpError(400, "Please enter a valid amount!");
      return next(error);
    }

    const updatedItem = await Item.findByIdAndUpdate(
      itemId,
      {
        name: name,
        price: price,
        category: categoryId,
      },
      { returnDocument: "after" },
    );

    if (!updateItem) {
      const error = createHttpError(400, "Item not update it!");
      return next(error);
    }

    res
      .status(200)
      .json({ success: true, message: "Item updated", data: updatedItem });
  } catch (error) {
    next(error);
  }
};

const deleteItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;

    if (!itemId) {
      const error = createHttpError(400, "Item ID Required!");
      return next(error);
    }

    const deletedItem = await Item.findByIdAndDelete(itemId);

    if (!deletedItem) {
      const error = createHttpError(404, "Item not found!");
      return next(error);
    }

    res
      .status(200)
      .json({ success: true, message: "Item deleted!", data: deletedItem });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addItem,
  getItems,
  getItemsByCategory,
  updateItem,
  deleteItem,
};
