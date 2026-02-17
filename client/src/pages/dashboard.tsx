import { useQuery } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Building2, 
  Users, 
  BookOpen, 
  ClipboardList 
} from "lucide-react";
import { type Department, type Lecturer, type Course, type Allocation } from "@shared/schema";

export default function DashboardPage() {
  const { data: depts } = useQuery<Department[]>({ queryKey: ["/api/departments"] });
  const { data: lects } = useQuery<Lecturer[]>({ queryKey: ["/api/lecturers"] });
  const { data: courses } = useQuery<Course[]>({ queryKey: ["/api/courses"] });
  const { data: allocs } = useQuery<Allocation[]>({ queryKey: ["/api/allocations"] });

  const stats = [
    { title: "Departments", count: depts?.length || 0, icon: Building2, color: "text-blue-500" },
    { title: "Lecturers", count: lects?.length || 0, icon: Users, color: "text-green-500" },
    { title: "Courses", count: courses?.length || 0, icon: BookOpen, color: "text-purple-500" },
    { title: "Allocations", count: allocs?.length || 0, icon: ClipboardList, color: "text-orange-500" },
  ];

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to the Lecturer Allocation System.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.count}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Allocations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {allocs?.slice(0, 5).map((alloc) => {
                const lect = lects?.find(l => l.lecturerId === alloc.lecturerId);
                const course = courses?.find(c => c.courseId === alloc.courseId);
                return (
                  <div key={alloc.allocationId} className="flex items-center justify-between p-2 border-rounded-md bg-muted/50">
                    <div className="text-sm font-medium">
                      {lect?.name} assigned to {course?.courseCode}
                    </div>
                    <div className="text-xs text-muted-foreground">{alloc.semester}</div>
                  </div>
                );
              })}
              {!allocs?.length && <p className="text-sm text-muted-foreground">No recent allocations.</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
