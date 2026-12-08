
import api from "./api";

// GET: Fetch employees of a restaurant
export const getEmployees = async (restaurantId) => {
    const response = await api.get(
        `/rms/owner/restaurant/${restaurantId}/employees`
    );

    return response.data;
};

// POST: Send employee invitation
export const inviteEmployee = async (employeeData) => {
    const response = await api.post(
        "/rms/owner/employee/invite",
        employeeData
    );

    return response.data;
};

// POST: Accept employee invitation
export const acceptEmployeeInvitation = async (invitationData) => {
    const response = await api.post(
        "/rms/employee/accept-invitation",
        invitationData
    );

    return response.data;
};

// PUT: Update employee details and role
export const updateEmployee = async (assignmentId, employeeData) => {
    const response = await api.put(
        `/rms/owner/employee/assignment/${assignmentId}`,
        employeeData
    );

    return response.data;
};

// DELETE: Remove employee from restaurant
export const deleteEmployee = async (assignmentId) => {
    const response = await api.delete(
        `/rms/owner/employee/assignment/${assignmentId}`
    );

    return response.data;
};
