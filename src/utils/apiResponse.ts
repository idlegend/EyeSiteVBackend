import { Response } from 'express';

interface ApiResponseData {
  success: boolean;
  message?: string;
  data?: any;
  errors?: any;
  meta?: {
    page?: number;
    pageSize?: number;
    totalPages?: number;
    totalCount?: number;
  };
}

export class ApiResponse {
  static success(res: Response, data: any = null, message?: string, statusCode = 200) {
    const response: ApiResponseData = {
      success: true,
      message,
      data,
    };
    return res.status(statusCode).json(response);
  }

  static error(res: Response, message: string, errors: any = null, statusCode = 400) {
    const response: ApiResponseData = {
      success: false,
      message,
      errors,
    };
    return res.status(statusCode).json(response);
  }

  static paginated(
    res: Response,
    data: any[],
    page: number,
    pageSize: number,
    totalCount: number,
    message?: string
  ) {
    const totalPages = Math.ceil(totalCount / pageSize);
    const response: ApiResponseData = {
      success: true,
      message,
      data,
      meta: {
        page,
        pageSize,
        totalPages,
        totalCount,
      },
    };
    return res.status(200).json(response);
  }
}