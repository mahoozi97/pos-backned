const createHttpError = require("http-errors");
const Table = require("../models/Table");
const mongoose = require("mongoose");

const addTable = async (req, res, next) => {
  try {
    const { tableNo, seats } = req.body;

    if (!tableNo) {
      const error = createHttpError(400, "All fields are required!");
      return next(error);
    }

    if (seats < 1) {
      const error = createHttpError(
        400,
        "Table capacity must be at least 1 seat!",
      );
      return next(error);
    }

    const foundTable = await Table.findOne({ tableNo });

    if (foundTable) {
      const error = createHttpError(400, "Table already exist!");
      return next(error);
    }

    const newTable = await Table.create({ tableNo, seats });

    console.log("✅ Table added!", newTable);
    res
      .status(201)
      .json({ success: true, message: "Table added!", data: newTable });
  } catch (error) {
    next(error);
  }
};

const getTables = async (req, res, next) => {
  try {
    const { status } = req.query;
    let filter = {};

    if (status) {
      filter.status = status;
    }
    const tables = await Table.find(filter).populate({
      path: "currentOrder",
      select: "customerDetails",
    });

    if (!tables) {
      const error = createHttpError(404, "No tables found!");
      return next(error);
    }

    console.log("✅ Fetched Tables:", tables);
    res.status(200).json({ success: true, data: tables });
  } catch (error) {
    next(error);
  }
};

const updateTable = async (req, res, next) => {
  try {
    const { status, orderId } = req.body;
    const { tableId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(tableId)) {
      const error = createHttpError(404, "Invalid table id!");
      return next(error);
    }

    const updatedTable = await Table.findByIdAndUpdate(
      tableId,
      { status, currentOrder: orderId },
      { new: true },
    );

    if (!updatedTable) {
      const error = createHttpError(404, "Table not found!");
      return next(error);
    }

    console.log("✅ Table updated!", updatedTable);
    res
      .status(201)
      .json({ success: true, message: "Table updated!", data: updatedTable });
  } catch (error) {
    next(error);
  }
};

module.exports = { addTable, getTables, updateTable };
