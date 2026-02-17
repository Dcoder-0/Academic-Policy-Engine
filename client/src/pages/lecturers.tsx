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
import { Plus, Users } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertLecturerSchema, type Lecturer, type InsertLecturer, type Department } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function LecturersPage() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  
  const { data: lecturers, isLoading: lectLoading } = useQuery<Lecturer[]>({ 
    queryKey: ["/api/lecturers"] 
  });
  
  const { data: departments } = useQuery<Department[]>({ 
    queryKey: ["/api/departments"] 
  });

  const form = useForm<InsertLecturer>({
    resolver: zodResolver(insertLecturerSchema),
    defaultValues: {
      name: "",
      email: "",
      academicRank: "",
      expertise: "",
      maxLoadUnits: 12,
      deptId: undefined,
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: InsertLecturer) => {
      const res = await apiRequest("POST", "/api/lecturers", values);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lecturers"] });
      toast({ title: "Success", description: "Lecturer added successfully" });
      setOpen(false);
      form.reset();
    },
  });

  if (lectLoading) return <div>Loading...</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Lecturers</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-lecturer">
              <Plus className="w-4 h-4 mr-2" /> Add Lecturer
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Lecturer</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Dr. Jane Doe" {...field} data-testid="input-lecturer-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="jane@uni.edu" {...field} value={field.value ?? ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="academicRank"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Rank</FormLabel>
                        <FormControl>
                          <Input placeholder="Professor" {...field} value={field.value ?? ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="expertise"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Expertise (Keywords)</FormLabel>
                      <FormControl>
                        <Input placeholder="AI, Algorithms, Database" {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="maxLoadUnits"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Max Load (Units)</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} value={field.value ?? 12} onChange={e => field.onChange(parseInt(e.target.value))} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="deptId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Department</FormLabel>
                        <Select onValueChange={(v) => field.onChange(parseInt(v))}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select dept" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {departments?.map(d => (
                              <SelectItem key={d.deptId} value={d.deptId.toString()}>
                                {d.deptName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={mutation.isPending} data-testid="button-submit">
                  {mutation.isPending ? "Adding..." : "Add Lecturer"}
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
                <TableHead>Name</TableHead>
                <TableHead>Rank</TableHead>
                <TableHead>Expertise</TableHead>
                <TableHead>Max Load</TableHead>
                <TableHead>Department</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lecturers?.map((lect) => (
                <TableRow key={lect.lecturerId}>
                  <TableCell className="font-medium">{lect.name}</TableCell>
                  <TableCell>{lect.academicRank}</TableCell>
                  <TableCell>{lect.expertise}</TableCell>
                  <TableCell>{lect.maxLoadUnits} units</TableCell>
                  <TableCell>
                    {departments?.find(d => d.deptId === lect.deptId)?.deptName || "N/A"}
                  </TableCell>
                </TableRow>
              ))}
              {!lecturers?.length && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No lecturers found.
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
