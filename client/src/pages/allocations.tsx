import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, ClipboardList } from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAllocationSchema, type Allocation, type InsertAllocation, type Lecturer, type Course } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Input } from "@/components/ui/input";

export default function AllocationsPage() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  
  const { data: allocations, isLoading: allocLoading } = useQuery<Allocation[]>({ 
    queryKey: ["/api/allocations"] 
  });
  
  const { data: lecturers } = useQuery<Lecturer[]>({ 
    queryKey: ["/api/lecturers"] 
  });
  
  const { data: courses } = useQuery<Course[]>({ 
    queryKey: ["/api/courses"] 
  });

  const form = useForm<InsertAllocation>({
    resolver: zodResolver(insertAllocationSchema),
    defaultValues: {
      lecturerId: undefined,
      courseId: undefined,
      semester: "Fall",
      academicYear: "2025/2026",
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: InsertAllocation) => {
      const res = await apiRequest("POST", "/api/allocations", values);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/allocations"] });
      toast({ title: "Success", description: "Allocation created successfully" });
      setOpen(false);
      form.reset();
    },
  });

  if (allocLoading) return <div>Loading...</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Allocations</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-allocation">
              <Plus className="w-4 h-4 mr-2" /> New Allocation
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Assign Lecturer to Course</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="lecturerId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lecturer</FormLabel>
                      <Select onValueChange={(v) => field.onChange(parseInt(v))}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select lecturer" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {lecturers?.map(l => (
                            <SelectItem key={l.lecturerId} value={l.lecturerId.toString()}>
                              {l.name} ({l.expertise})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="courseId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course</FormLabel>
                      <Select onValueChange={(v) => field.onChange(parseInt(v))}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select course" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {courses?.map(c => (
                            <SelectItem key={c.courseId} value={c.courseId.toString()}>
                              {c.courseCode}: {c.courseTitle}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="semester"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Semester</FormLabel>
                        <FormControl>
                          <Input {...field} value={field.value ?? ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="academicYear"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Academic Year</FormLabel>
                        <FormControl>
                          <Input {...field} value={field.value ?? ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={mutation.isPending} data-testid="button-submit">
                  {mutation.isPending ? "Assigning..." : "Assign Allocation"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lecturer</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Semester</TableHead>
                <TableHead>Year</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allocations?.map((alloc) => {
                const lect = lecturers?.find(l => l.lecturerId === alloc.lecturerId);
                const course = courses?.find(c => c.courseId === alloc.courseId);
                return (
                  <TableRow key={alloc.allocationId}>
                    <TableCell className="font-medium">{lect?.name || "Unknown"}</TableCell>
                    <TableCell>{course?.courseCode} - {course?.courseTitle}</TableCell>
                    <TableCell>{alloc.semester}</TableCell>
                    <TableCell>{alloc.academicYear}</TableCell>
                  </TableRow>
                );
              })}
              {!allocations?.length && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    No allocations found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
