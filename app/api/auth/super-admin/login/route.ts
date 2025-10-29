import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db/dbConnect';
import SuperAdmin from '@/lib/db/models/SuperAdmin.model';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();
    const { email, password, twoFactorCode } = body;

    // Validate required fields
    if (!email || !password || !twoFactorCode) {
      return NextResponse.json(
        { success: false, error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Find super admin by email
    const superAdmin = await SuperAdmin.findOne({ email: email.toLowerCase() });

    if (!superAdmin) {
      return NextResponse.json({ success: false, error: 'Invalid credentials' }, { status: 401 });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, superAdmin.password);

    if (!isPasswordValid) {
      return NextResponse.json({ success: false, error: 'Invalid credentials' }, { status: 401 });
    }

    // For now, accept "000000" as valid 2FA code (before 2FA is fully implemented)
    if (twoFactorCode !== '000000') {
      return NextResponse.json(
        { success: false, error: 'Invalid 2FA code. Use 000000 for now.' },
        { status: 401 }
      );
    }

    // Update last login
    superAdmin.lastLogin = new Date();
    await superAdmin.save();

    // Return success with admin data (excluding password)
    return NextResponse.json({
      success: true,
      message: 'Login successful',
      admin: {
        id: superAdmin._id,
        email: superAdmin.email,
        name: superAdmin.name,
        role: 'super_admin',
      },
    });
  } catch (error) {
    console.error('Super admin login error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
