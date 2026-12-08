
interface Job {
  title: string;
  salary: number | string | null;
}

const jobs: Job[] = [
  { title: "React", salary: 50000 },
  { title: "Next.js", salary: "70000" },
  { title: "Node.js", salary: null }
];

jobs.map((job)=>{
  if(job.salary===null)
    return {...job,salary:0}
  if(typeof job.salary==="string")
  {
    if(!Number.isFinite(job.salary))
    {return {...job,salary:0}}
    return  {...job,salary:Number(job.salary)}}
  }
  return job
})


const total = jobs.reduce(
  (sum, job) => sum + job.salary,
  0
);






interface User {
  id: string;
  email: string;
}

async function getEmail(): Promise<string> {
  const response = await fetch("/api/user");
  const data: unknown = await response.json();

  if(data !== null &&
    typeof data ==="object"&&
    typeof data.id ==="string"&&
    typeof data.email ==="string"&&
    "id" in data &&
    "email" in data &&
  ){
    
  return data.email.toLowerCase();
  }

  throw new Error("Error")
}









type ApiResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

interface Job {
  title: string;
  skills?: string[];
}

function getReactSkills(
  result: ApiResult<Job>
): string[] {
  if(success){
  return result.data.skills?.filter(
    (skill) => skill.includes("React")
  );
  }
  return [result.error]
}
