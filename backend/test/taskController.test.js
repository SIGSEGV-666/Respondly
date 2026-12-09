const test = require("node:test");
const assert = require("node:assert/strict");
const Task = require("../models/Task");
const User = require("../models/User");
const Report = require("../models/Report");
const { createTask, getTasks } = require("../src/controllers/taskController");

async function createTaskAs(user, body) {
  const originalFindById = Report.findById;
  const originalExists = User.exists;
  const originalCreate = Task.create;
  let createdTask;
  Report.findById = async (id) => ({ _id: id });
  User.exists = async () => true;
  Task.create = async (task) => {
    createdTask = task;
    return task;
  };
  const response = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  try {
    await createTask({ user, body }, response);
    return { createdTask, response };
  } finally {
    Report.findById = originalFindById;
    User.exists = originalExists;
    Task.create = originalCreate;
  }
}

async function listTasksAs(user) {
  const originalFind = Task.find;
  let filters;
  const tasks = [{ taskName: "Assigned task" }];
  Task.find = (query) => {
    filters = query;
    return {
      populate() {
        return this;
      },
      sort() {
        return Promise.resolve(tasks);
      },
    };
  };
  const response = {
    body: null,
    json(body) {
      this.body = body;
      return this;
    },
  };

  try {
    await getTasks({ user }, response);
    return { filters, response, tasks };
  } finally {
    Task.find = originalFind;
  }
}

test("volunteers can list only tasks assigned to them", async () => {
  const volunteerId = "volunteer-account-id";
  const { filters, response, tasks } = await listTasksAs({
    _id: volunteerId,
    role: "Volunteer",
  });

  assert.deepEqual(filters, { assignedVolunteer: volunteerId });
  assert.deepEqual(response.body.tasks, tasks);
});

test("Managers can list all volunteer tasks", async () => {
  const { filters } = await listTasksAs({
    _id: "manager-account-id",
    role: "Manager",
  });

  assert.deepEqual(filters, {});
});

test("managers can still create tasks for a selected volunteer", async () => {
  const assignedVolunteer = "selected-volunteer-id";
  const { createdTask, response } = await createTaskAs(
    { _id: "manager-account-id", role: "Manager" },
    {
      taskName: "Deliver water",
      description: "Deliver water to the collection point.",
      reportId: "incident-report-id",
      assignedVolunteer,
    },
  );

  assert.equal(response.statusCode, 201);
  assert.equal(createdTask.assignedVolunteer, assignedVolunteer);
});
