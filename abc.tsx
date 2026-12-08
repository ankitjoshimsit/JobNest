type ApiResult<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: string;
    };

interface User {
  id: number;
  name: string;
  email?: string|null ;
}

async function fetchUser(): Promise<ApiResult<User|undefined>> {
  return {
    success: true,
    data: {
      id: 1,
      name: "Rahul"
    }
  };
}

async function getEmail(): Promise<string|undefined> {
  const result:ApiResult<User|undefined> = await fetchUser();

  // if (result.success) {
  //   return result.data.email.toLowerCase();
  // }

  // return result.error;
if (result.success) {
   return (result?.data?.email?.toLowerCase())  ??  "Invalid";}
   return (result?.error) ?? "Error"
}