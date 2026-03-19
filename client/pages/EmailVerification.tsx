import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Loader2, Mail, Key } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function EmailVerification() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'checking' | 'success' | 'error' | 'manual'>('checking');
  const [message, setMessage] = useState('');
  const [needsResend, setNeedsResend] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    const success = searchParams.get('success');
    const messageParam = searchParams.get('message');

    if (success === 'true') {
      setStatus('success');
      setMessage(messageParam || 'Email của bạn đã được xác nhận thành công!');
    } else if (success === 'false') {
      setStatus('error');
      setMessage(messageParam || 'Xác nhận email không thành công. Vui lòng thử lại.');
      setNeedsResend(true);
    } else {
      // No success param - show manual verification form
      setStatus('manual');
      setMessage('Vui lòng nhập mã xác nhận đã được gửi đến email của bạn');
    }
  }, [searchParams]);

  const handleResendVerification = async () => {
    try {
      const email = localStorage.getItem('pending_verification_email');
      if (!email) {
        setMessage('Không tìm thấy email cần xác nhận');
        return;
      }

      const response = await fetch('/api/resend-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage('Email xác nhận đã được gửi lại. Vui lòng kiểm tra hộp thư của bạn.');
        setNeedsResend(false);
      } else {
        setMessage(data.message || 'Gửi lại email xác nhận thất bại. Vui lòng thử lại sau.');
      }
    } catch (error) {
      setMessage('Lỗi khi gửi lại email xác nhận. Vui lòng thử lại sau.');
    }
  };

  const handleManualVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationCode.trim()) {
      setMessage('Vui lòng nhập mã xác nhận');
      return;
    }

    try {
      setIsVerifying(true);
      const email = localStorage.getItem('pending_verification_email');
      if (!email) {
        setMessage('Không tìm thấy email cần xác nhận');
        setIsVerifying(false);
        return;
      }

      const response = await fetch('/api/verify-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          email, 
          code: verificationCode.toUpperCase() 
        }),
      });

      const data = await response.json();

      if (data.success) {
        setStatus('success');
        setMessage(data.message || 'Xác nhận email thành công!');
      } else {
        setStatus('error');
        setMessage(data.message || 'Mã xác nhận không hợp lệ');
        setNeedsResend(true);
      }
    } catch (error) {
      setStatus('error');
      setMessage('Lỗi khi xác nhận email. Vui lòng thử lại sau.');
      setNeedsResend(true);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Card className="border border-slate-700 bg-slate-800 shadow-xl">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              {status === 'checking' && (
                <div className="w-16 h-16 flex items-center justify-center rounded-full bg-blue-500/20">
                  <Loader2 className="h-8 w-8 text-blue-400 animate-spin" />
                </div>
              )}
              {status === 'success' && (
                <div className="w-16 h-16 flex items-center justify-center rounded-full bg-green-500/20">
                  <CheckCircle className="h-8 w-8 text-green-400" />
                </div>
              )}
              {status === 'error' && (
                <div className="w-16 h-16 flex items-center justify-center rounded-full bg-red-500/20">
                  <XCircle className="h-8 w-8 text-red-400" />
                </div>
              )}
            </div>
            <CardTitle className="text-2xl font-bold text-white">
              {status === 'checking' ? 'Đang xác nhận...' : 
               status === 'success' ? 'Xác nhận thành công!' : 
               status === 'manual' ? 'Xác nhận email' : 'Xác nhận thất bại'}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <p className="text-slate-300">
              {message}
            </p>

            {status === 'manual' && (
              <form onSubmit={handleManualVerification} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="verification-code" className="text-left block text-sm font-medium">
                    Nhập mã xác nhận
                  </Label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="verification-code"
                      type="text"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      placeholder="Nhập mã 8 ký tự"
                      className="pl-10"
                      maxLength={8}
                      disabled={isVerifying}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground text-left">
                    Mã xác nhận gồm 8 ký tự đã được gửi đến email của bạn
                  </p>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  disabled={isVerifying || !verificationCode.trim()}
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Đang xác nhận...
                    </>
                  ) : (
                    'Xác nhận email'
                  )}
                </Button>
              </form>
            )}

            {status === 'error' && needsResend && (
              <div className="space-y-4">
                <Button
                  onClick={handleResendVerification}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Gửi lại email xác nhận
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate('/auth')}
                  className="w-full"
                >
                  Quay lại đăng nhập
                </Button>
              </div>
            )}

            {status === 'success' && (
              <Button
                onClick={() => navigate('/auth')}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                Tiếp tục đăng nhập
              </Button>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}