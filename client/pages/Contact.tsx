import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
} from 'lucide-react';
import { contactApi } from '@/lib/api';

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function Contact() {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
    },
  });

  const onSubmit = async (data: ContactFormData) => {
    try {
      setIsSubmitting(true);
      
      // The form validation ensures all required fields are present
      await contactApi.createMessage({
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message
      });
      
      toast.success(t('contact.success.title'), {
        description: t('contact.success.description'),
      });
      
      form.reset();
    } catch (error) {
      toast.error(t('contact.error.title'), {
        description: t('contact.error.description'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container max-w-4xl px-4">
        <div className="text-center mb-8 mt-4">
          <h1 className="text-3xl font-bold text-primary mb-2">
            {t('contact.title')}
          </h1>
          <p className="text-muted-foreground">
            {t('contact.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Contact Form */}
          <Card className="shadow-md border rounded-lg">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl text-primary">
                {t('contact.form.title')}
              </CardTitle>
              <CardDescription>
                {t('contact.form.description')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">{t('contact.form.name')}</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={t('contact.form.name.placeholder')} 
                            {...field} 
                            className="h-10"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">{t('contact.form.email')}</FormLabel>
                        <FormControl>
                          <Input 
                            type="email"
                            placeholder={t('contact.form.email.placeholder')} 
                            {...field} 
                            className="h-10"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">{t('contact.form.subject')}</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={t('contact.form.subject.placeholder')} 
                            {...field} 
                            className="h-10"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">{t('contact.form.message')}</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder={t('contact.form.message.placeholder')}
                            className="min-h-24"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="submit" 
                    className="w-full bg-primary text-white py-2"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center">
                        <span className="animate-spin h-4 w-4 mr-2"></span>
                        {t('contact.form.sending')}
                      </span>
                    ) : (
                      t('contact.form.send')
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <div className="space-y-4">
            <Card className="shadow-md border rounded-lg">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl text-primary">
                  {t('contact.info.title')}
                </CardTitle>
                <CardDescription>
                  {t('contact.info.description')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium">{t('contact.email')}</h3>
                    <p className="text-muted-foreground text-sm">khoacorn938@gmail.com</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium">{t('contact.phone')}</h3>
                    <p className="text-muted-foreground text-sm">+84 389902649</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium">{t('contact.address')}</h3>
                    <p className="text-muted-foreground text-sm">{t('contact.address.value')}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium">{t('contact.hours')}</h3>
                    <div className="text-muted-foreground text-sm space-y-1">
                      <p>{t('contact.hours.weekdays')}: 8:00 AM - 6:00 PM</p>
                      <p>{t('contact.hours.saturday')}: 9:00 AM - 4:00 PM</p>
                      <p>{t('contact.hours.sunday')}: {t('contact.hours.closed')}</p>
                    </div>
                  </div>
                </div>

                {/* Google Map Embed */}
                <div className="mt-4 rounded-lg overflow-hidden border h-48">
                  <iframe 
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.529899769846!2d106.6872373147775!3d10.77765199232374!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f42e4d6a68d%3A0x6d4d7d7b6d7b6d7b!2s283%20L%C3%AA%20%C4%90%E1%BA%A1i%20H%C3%A0nh%2C%20Ph%C6%B0%E1%BB%9Bc%20Hi%E1%BB%87p%2C%20Ph%C3%BA%20Nhu%E1%BA%ADn%2C%20H%E1%BB%93%20Ch%C3%AD%20Minh%2C%20Vietnam!5e0!3m2!1sen!2s!4v1650000000000!5m2!1sen!2s" 
                    width="100%" 
                    height="100%" 
                    className="contact-map-iframe"
                    allowFullScreen 
                    loading="lazy" 
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Our Location"
                  ></iframe>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}