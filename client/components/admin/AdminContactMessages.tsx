import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { adminApi } from '@/lib/adminApi';
import { ContactMessage } from '@/lib/api'; // Import the ContactMessage interface

const contactApi = adminApi.contact;
import { Search, Reply, Eye, Trash2, Calendar, Clock, User, ShieldCheck, Send, RefreshCw, MessageSquare, MessageCircle } from 'lucide-react';

export default function AdminContactMessages() {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [response, setResponse] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      // Only pass parameters that are not undefined
      const params: { status?: string; search?: string } = {};
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      if (search) {
        params.search = search;
      }
      const result = await adminApi.contact.getAllMessages(params);
      setMessages(result.data);
    } catch (error) {
      toast.error(t('admin.contact.load_error'));
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, [statusFilter, search]);

  const handleStatusChange = async (id: string, status: 'unread' | 'read' | 'replied') => {
    try {
      await adminApi.contact.updateMessageStatus(id, { status });
      fetchMessages();
      toast.success('Status updated successfully');
    } catch (error) {
      toast.error('Failed to update status');
      console.error(error);
    }
  };

  const handleReply = async () => {
    if (!selectedMessage) return;
    
    try {
      setIsReplying(true);
      await adminApi.contact.updateMessageStatus(selectedMessage.id, {
        status: 'replied',
        response,
        respondedBy: 'Admin', // In a real app, this would be the current admin user
      });
      
      fetchMessages();
      setSelectedMessage(null);
      setResponse('');
      toast.success(t('admin.contact.reply_sent'));
    } catch (error) {
      toast.error(t('admin.contact.reply_error'));
      console.error(error);
    } finally {
      setIsReplying(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminApi.contact.deleteMessage(id);
      fetchMessages();
      toast.success(t('admin.contact.delete_success'));
    } catch (error) {
      toast.error(t('admin.contact.delete_error'));
      console.error(error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'unread':
        return <Badge variant="destructive">{t('admin.contact.status.unread')}</Badge>;
      case 'read':
        return <Badge variant="secondary">{t('admin.contact.status.read')}</Badge>;
      case 'replied':
        return <Badge variant="default">{t('admin.contact.status.replied')}</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">{t('admin.contact.title')}</h1>
        <p className="text-muted-foreground text-sm sm:text-base">{t('admin.contact.subtitle')}</p>
      </div>

      <Card className="border-0 shadow-none">
        <CardHeader className="px-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <MessageSquare className="h-5 w-5 text-primary" />
                {t('admin.contact.title')}
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">{t('admin.contact.subtitle')}</CardDescription>
            </div>
            <Button onClick={fetchMessages} className="flex items-center gap-2 w-full sm:w-auto text-sm sm:text-base">
              <RefreshCw className="h-4 w-4" />
              {t('admin.contact.refresh')}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="px-0">
          {/* Filters */}
          <div className="flex flex-col gap-4 mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder={t('admin.contact.search_placeholder')}
                className="pl-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('admin.contact.filter.all')}</SelectItem>
                <SelectItem value="unread">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                    {t('admin.contact.status.unread')}
                  </div>
                </SelectItem>
                <SelectItem value="read">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                    {t('admin.contact.status.read')}
                  </div>
                </SelectItem>
                <SelectItem value="replied">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    {t('admin.contact.status.replied')}
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Messages Table */}
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full"></div>
            </div>
          ) : messages.length === 0 ? (
            <Card className="border-2 border-dashed border-muted-foreground/20">
              <CardContent className="pt-12 text-center pb-12">
                <div className="mx-auto bg-muted rounded-full p-4 w-16 h-16 flex items-center justify-center mb-4">
                  <MessageSquare className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{t('admin.contact.no_messages_title')}</h3>
                <p className="text-muted-foreground">
                  {t('admin.contact.no_messages')}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="font-semibold text-xs sm:text-sm">{t('admin.contact.table.name')}</TableHead>
                    <TableHead className="font-semibold text-xs sm:text-sm">{t('admin.contact.table.email')}</TableHead>
                    <TableHead className="font-semibold text-xs sm:text-sm">{t('admin.contact.table.subject')}</TableHead>
                    <TableHead className="font-semibold text-xs sm:text-sm">{t('admin.contact.table.date')}</TableHead>
                    <TableHead className="font-semibold text-xs sm:text-sm">{t('admin.contact.table.status')}</TableHead>
                    <TableHead className="text-right font-semibold text-xs sm:text-sm">{t('admin.contact.table.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {messages.map((message) => (
                    <TableRow 
                      key={message.id} 
                      className="hover:bg-muted/50 transition-colors"
                    >
                      <TableCell className="font-medium max-w-[120px] sm:max-w-[150px]">
                        <div className="flex items-center gap-2">
                          <div className="bg-primary/10 rounded-full p-1.5 sm:p-2">
                            <User className="h-3 w-3 sm:h-4 sm:w-4 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-medium truncate">{message.name}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[100px] sm:max-w-[150px]">
                        <div className="text-xs sm:text-sm truncate" title={message.email}>
                          {message.email}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[120px] sm:max-w-[200px]">
                        <div className="font-medium text-xs sm:text-sm truncate">{message.subject}</div>
                        <div className="text-xs text-muted-foreground line-clamp-1 sm:line-clamp-2">
                          {message.message}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs sm:text-sm">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
                          <span className="truncate">{new Date(message.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                          <span className="truncate">{new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 sm:gap-2">
                          {getStatusBadge(message.status)}
                          {message.status === 'replied' && message.respondedAt && (
                            <div className="text-xs text-muted-foreground hidden sm:block">
                              {new Date(message.respondedAt).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right w-[100px]">
                        <div className="flex justify-end gap-1 sm:gap-2 flex-nowrap">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedMessage(message)}
                                className="h-8 w-8 sm:h-9 sm:w-9 p-0 hover:bg-primary hover:text-primary-foreground transition-colors flex-shrink-0"
                              >
                                <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
                                  <MessageSquare className="h-5 w-5 text-primary" />
                                  {t('admin.contact.view_message')}
                                </DialogTitle>
                                <DialogDescription className="text-xs sm:text-sm">
                                  {t('admin.contact.message_details')}
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4 sm:space-y-6">
                                <div className="grid grid-cols-1 gap-4">
                                  <div>
                                    <h4 className="font-semibold text-sm mb-1 flex items-center gap-2">
                                      <User className="h-4 w-4" />
                                      {t('admin.contact.form.name')}
                                    </h4>
                                    <p className="bg-muted p-2 rounded text-sm">{message.name}</p>
                                  </div>
                                  <div>
                                    <h4 className="font-semibold text-sm mb-1">
                                      {t('admin.contact.form.email')}
                                    </h4>
                                    <p className="bg-muted p-2 rounded text-sm">{message.email}</p>
                                  </div>
                                </div>
                                
                                <div>
                                  <h4 className="font-semibold text-sm mb-1">
                                    {t('admin.contact.form.subject')}
                                  </h4>
                                  <p className="bg-muted p-2 rounded text-sm">{message.subject}</p>
                                </div>
                                
                                <div>
                                  <h4 className="font-semibold text-sm mb-1 flex items-center gap-2">
                                    <MessageSquare className="h-4 w-4" />
                                    {t('admin.contact.form.message')}
                                  </h4>
                                  <div className="bg-muted p-3 rounded whitespace-pre-wrap text-sm">
                                    {message.message}
                                  </div>
                                </div>
                                
                                {message.response && (
                                  <div className="border-t pt-4">
                                    <h4 className="font-semibold text-sm mb-2 flex items-center gap-2 text-green-700">
                                      <ShieldCheck className="h-4 w-4" />
                                      {t('admin.contact.reply')}
                                    </h4>
                                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border border-green-100">
                                      <p className="whitespace-pre-wrap mb-2 text-gray-800 dark:text-gray-800 font-medium text-sm">{message.response}</p>
                                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                        {message.respondedAt && (
                                          <span className="flex items-center gap-1">
                                            <Clock className="h-3 w-3" />
                                            {new Date(message.respondedAt).toLocaleString()}
                                          </span>
                                        )}
                                        {message.respondedBy && (
                                          <span className="flex items-center gap-1">
                                            <User className="h-3 w-3" />
                                            {message.respondedBy}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                              {!message.response && (
                                <div className="flex flex-wrap gap-2 pt-4">
                                  <Button
                                    onClick={() => {
                                      setSelectedMessage(message);
                                      setResponse('');
                                    }}
                                    className="flex items-center gap-2 text-sm"
                                  >
                                    <Reply className="h-4 w-4" />
                                    {t('admin.contact.reply')}
                                  </Button>
                                  <Button
                                    variant="outline"
                                    onClick={() => handleStatusChange(message.id, 'read')}
                                    className="flex items-center gap-2 text-sm"
                                  >
                                    <Eye className="h-4 w-4" />
                                    {t('admin.contact.mark_as_read')}
                                  </Button>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>

                          {!message.response && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedMessage(message);
                                    setResponse('');
                                  }}
                                  className="h-8 w-8 sm:h-9 sm:w-9 p-0 hover:bg-green-500 hover:text-white transition-colors flex-shrink-0"
                                >
                                  <Reply className="h-3 w-3 sm:h-4 sm:w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
                                    <Send className="h-5 w-5 text-primary" />
                                    {t('admin.contact.reply_message')}
                                  </DialogTitle>
                                  <DialogDescription className="text-xs sm:text-sm">
                                    {t('admin.contact.reply_to', { name: message.name })}
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 sm:space-y-6">
                                  <Card className="bg-muted/30">
                                    <CardContent className="pt-4">
                                      <h4 className="font-semibold mb-2 flex items-center gap-2 text-sm">
                                        <MessageCircle className="h-4 w-4" />
                                        {t('admin.contact.original_message')}
                                      </h4>
                                      <div className="text-sm bg-background p-3 rounded">
                                        {message.message}
                                      </div>
                                    </CardContent>
                                  </Card>
                                  
                                  <div>
                                    <h4 className="font-semibold mb-2 flex items-center gap-2 text-sm">
                                      <Reply className="h-4 w-4" />
                                      {t('admin.contact.reply_content')}
                                    </h4>
                                    <Textarea
                                      placeholder={t('admin.contact.reply_placeholder')}
                                      value={response}
                                      onChange={(e) => setResponse(e.target.value)}
                                      rows={6}
                                      className="min-h-[120px] text-sm"
                                    />
                                  </div>
                                </div>
                                <div className="flex flex-wrap justify-end gap-2 pt-4">
                                  <Button
                                    variant="outline"
                                    onClick={() => setSelectedMessage(null)}
                                    className="text-sm"
                                  >
                                    {t('admin.contact.cancel')}
                                  </Button>
                                  <Button
                                    onClick={handleReply}
                                    disabled={isReplying || !response.trim()}
                                    className="flex items-center gap-2 text-sm"
                                  >
                                    {isReplying ? (
                                      <span className="flex items-center">
                                        <span className="animate-spin h-4 w-4 mr-2"></span>
                                        {t('admin.contact.sending')}
                                      </span>
                                    ) : (
                                      <>
                                        <Send className="h-4 w-4" />
                                        {t('admin.contact.send_reply')}
                                      </>
                                    )}
                                  </Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(message.id)}
                            className="h-8 w-8 sm:h-9 sm:w-9 p-0 hover:bg-destructive hover:text-destructive-foreground transition-colors flex-shrink-0"
                          >
                            <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
