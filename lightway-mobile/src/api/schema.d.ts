export interface paths {
  '/auth/login': {
    post: {
      requestBody: {
        content: {
          'application/json': {
            identifier: string;
            password: string;
          };
        };
      };
      responses: {
        200: {
          content: {
            'application/json': {
              accessToken: string;
              refreshToken: string;
            };
          };
        };
      };
    };
  };
  '/auth/refresh': {
    post: {
      requestBody: {
        content: {
          'application/json': {
            refreshToken: string;
          };
        };
      };
      responses: {
        200: {
          content: {
            'application/json': {
              accessToken: string;
              refreshToken?: string;
            };
          };
        };
      };
    };
  };
  '/auth/logout': {
    post: {
      responses: {
        200: {
          content: {
            'application/json': {
              ok: boolean;
            };
          };
        };
      };
    };
  };
}