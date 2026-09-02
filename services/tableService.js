const Table = require("../models/Table");
const createHttpError = require("http-errors");

const tableService = async (tableId, phoneNo) => {
  const foundTable = await Table.findOne({
    _id: tableId,
    status: { $in: ["Available", "Pending"] },
  }).populate({
    path: "currentOrder",
    select: "customerDetails",
  });

  if (!foundTable) {
    throw createHttpError(404, "Table not found or booked");
  }

  if (
    foundTable.status === "Pending" &&
    foundTable.currentOrder?.customerDetails?.phone !== phoneNo
  ) {
    throw createHttpError(400, "This Table is pending to other customer!");
  }

  foundTable.status = "Pending";
  await foundTable.save();
  return foundTable;
};

module.exports = tableService;
