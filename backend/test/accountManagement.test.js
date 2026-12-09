const test = require("node:test");
const assert = require("node:assert/strict");
const User = require("../models/User");
const { updateUserRole } = require("../src/controllers/authController");

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("account role updates accept valid roles and clear pending requests", async () => {
  const originalUpdate = User.findByIdAndUpdate;
  let update;
  const account = {
    _id: "account-id",
    name: "Resident Account",
    email: "resident@example.com",
    role: "Manager",
  };
  User.findByIdAndUpdate = async (...args) => {
    update = args;
    return account;
  };
  const response = createResponse();

  try {
    await updateUserRole(
      { params: { userId: "account-id" }, body: { role: "Manager" } },
      response,
    );
  } finally {
    User.findByIdAndUpdate = originalUpdate;
  }

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.user.role, "Manager");
  assert.deepEqual(update[1], { role: "Manager", requestedRole: null });
  assert.equal(update[2].runValidators, true);
});

test("account role updates reject invalid roles without changing the account", async () => {
  const originalUpdate = User.findByIdAndUpdate;
  let updateCalled = false;
  User.findByIdAndUpdate = async () => {
    updateCalled = true;
  };
  const response = createResponse();

  try {
    await updateUserRole(
      { params: { userId: "account-id" }, body: { role: "Owner" } },
      response,
    );
  } finally {
    User.findByIdAndUpdate = originalUpdate;
  }

  assert.equal(response.statusCode, 400);
  assert.equal(updateCalled, false);
});
