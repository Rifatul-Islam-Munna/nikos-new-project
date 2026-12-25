import { listTestimonials } from "./actions";
import TestimonialsEditor from "./TestimonialsEditor";

export default async function TestimonialsPage() {
  return <TestimonialsEditor testimonials={await listTestimonials()} />;
}
