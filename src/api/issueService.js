import api from "./axios";

// ------------------- Issue APIs -------------------

// Get all issues
export const getAllIssues = () => {
  return api.get("/issues");
};

// Get issue by ID
export const getIssueById = (issueId) => {
  return api.get(`/issues/${issueId}`);
};

// Get all issues for a specific project
export const getIssuesByProject = (projectId) => {
  return api.get(`/projects/${projectId}/issues`);
};

// Get issues created by a specific user
export const getIssuesByOwner = (ownerId) => {
  return api.get(`/issues/owner/${ownerId}`);
};

// Get issues assigned to a specific user
export const getIssuesByAssignee = (assigneeId) => {
  return api.get(`/issues/assignee/${assigneeId}`);
};

// Create a new issue
export const createIssue = (data) => {
  return api.post("/issues", data);
};

// Update an existing issue
export const updateIssue = (issueId, data) => {
  return api.put(`/issues/${issueId}`, data);
};

// Delete an issue
export const deleteIssue = (issueId) => {
  return api.delete(`/issues/${issueId}`);
};