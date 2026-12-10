
const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const crypto = require("crypto");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const dbPath = path.join(__dirname, "db.json");

const readDatabase = () => {
    return JSON.parse(fs.readFileSync(dbPath, "utf-8"));
};

const saveDatabase = (database) => {
    fs.writeFileSync(dbPath, JSON.stringify(database, null, 2));
};

const generateGroupCode = (groups) => {
    let code;

    do {
        code = crypto.randomBytes(3).toString("hex").toUpperCase();
    } while (groups.some(group => group.groupCode === code));

    return code;
};

app.get("/", (req, res) => {
    res.send("Welcome to Split Bro Backend!");
});

app.get("/api/groups", (req, res) => {
    const database = readDatabase();
    res.json(database.groups);
});

app.get("/api/groups/:id", (req, res) => {
    const database = readDatabase();

    const group = database.groups.find(
        item => item.groupId === req.params.id
    );

    if (!group) {
        return res.status(404).json({
            message: "Group not found"
        });
    }

    res.json(group);
});

app.post("/api/groups", (req, res) => {
    const { groupName, createdBy, members } = req.body;

    if (
        typeof groupName !== "string" ||
        !groupName.trim() ||
        typeof createdBy !== "string" ||
        !createdBy.trim() ||
        !Array.isArray(members)
    ) {
        return res.status(400).json({
            message: "Valid groupName, createdBy and members are required"
        });
    }

    const database = readDatabase();

    const groupId = `GRP${Date.now()}${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

    const newGroup = {
        ...req.body,
        groupId,
        groupName: groupName.trim(),
        groupCode: req.body.groupCode || generateGroupCode(database.groups),
        createdBy: createdBy.trim(),
        members,
        expenses: Array.isArray(req.body.expenses)
            ? req.body.expenses
            : [],
        settledPayments: Array.isArray(req.body.settledPayments)
            ? req.body.settledPayments
            : [],
        createdAt: req.body.createdAt || new Date().toISOString()
    };

    if (
        database.groups.some(
            group => group.groupCode === newGroup.groupCode
        )
    ) {
        return res.status(409).json({
            message: "Group code already exists"
        });
    }

    database.groups.push(newGroup);
    saveDatabase(database);

    res.status(201).json({
        message: "Group created successfully",
        group: newGroup
    });
});

app.put("/api/groups/:id", (req, res) => {
    const database = readDatabase();

    const index = database.groups.findIndex(
        item => item.groupId === req.params.id
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Group not found"
        });
    }

    const updatedData = req.body;

    if (
        updatedData.groupName !== undefined &&
        (typeof updatedData.groupName !== "string" ||
            !updatedData.groupName.trim())
    ) {
        return res.status(400).json({
            message: "Group name cannot be empty"
        });
    }

    if (
        updatedData.members !== undefined &&
        !Array.isArray(updatedData.members)
    ) {
        return res.status(400).json({
            message: "Members must be an array"
        });
    }

    const updatedGroup = {
        ...database.groups[index],
        ...updatedData,
        groupId: database.groups[index].groupId
    };

    if (updatedData.groupName !== undefined) {
        updatedGroup.groupName = updatedData.groupName.trim();
    }

    if (
        updatedData.groupCode !== undefined &&
        database.groups.some(
            (group, i) =>
                i !== index &&
                group.groupCode === updatedData.groupCode
        )
    ) {
        return res.status(409).json({
            message: "Group code already exists"
        });
    }

    database.groups[index] = updatedGroup;
    saveDatabase(database);

    res.json({
        message: "Group updated successfully",
        group: updatedGroup
    });
});

app.delete("/api/groups/:id", (req, res) => {
    const database = readDatabase();

    const index = database.groups.findIndex(
        item => item.groupId === req.params.id
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Group not found"
        });
    }

    database.groups.splice(index, 1);
    saveDatabase(database);

    res.json({
        message: "Group deleted successfully"
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
