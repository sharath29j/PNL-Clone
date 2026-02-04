import GlobalAxiosConfig from './GlobalAxiosConfig';

export const RoleExplorationService = {
    getRoleResponsibilities: async (roleId: string) => {
        try {
            const response = await GlobalAxiosConfig.get(
                `/api/student/v1/role-exploration/role-responsibilities/${roleId}`
            );
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getRoleDetails: async (roleId: string) => {
        try {
            const response = await GlobalAxiosConfig.get(
                `/api/student/v1/role-exploration/role-details/${roleId}`
            );
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getHiringCompanyDetails: async (roleId: string) => {
        try {
            const response = await GlobalAxiosConfig.get(
                `/api/student/v1/role-exploration/hiring-company-details/${roleId}`
            );
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getCareerPath: async (roleId: string) => {
        try {
            const response = await GlobalAxiosConfig.get(
                `/api/student/v1/role-exploration/career/${roleId}`
            );
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getRoleSkills: async (roleId: string) => {
        try {
            const response = await GlobalAxiosConfig.get(
                `/api/student/v1/role-exploration/role-skills/${roleId}`
            );
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getTools: async (roleId: string) => {
        try {
            const response = await GlobalAxiosConfig.get(
                `/api/student/v1/role-exploration/tools/${roleId}`
            );
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getDayInLifeVideo: async (roleId: string) => {
        try {
            const response = await GlobalAxiosConfig.get(
                `/api/student/v1/role-exploration/day-in-life-video/${roleId}`
            );
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getFAQs: async (roleId: string) => {
        try {
            const response = await GlobalAxiosConfig.get(
                `/api/student/v1/role-exploration/faqs/${roleId}`
            );
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getInsights: async (roleId: string) => {
        try {
            const response = await GlobalAxiosConfig.get(
                `/api/student/v1/role-exploration/insights/${roleId}`
            );
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getGlobalDemand: async (roleId: string) => {
        try {
            const response = await GlobalAxiosConfig.get(
                `/api/student/v1/role-exploration/global-demand/${roleId}`
            );
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getLearningJourneyCourseList: async (params: { roleId: string; domainId: string; userId: string }) => {
        try {
            const response = await GlobalAxiosConfig.post(
                `/api/student/v2/role-exploration/course-list`,
                params
            );
            return response.data;
        } catch (error) {
            throw error;
        }
    },
};

export default RoleExplorationService;
