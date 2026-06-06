import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import dbConnect from '@/lib/db';
import Url from '@/models/Url';
import { revalidatePath } from 'next/cache';

export async function DELETE(request, context) {
  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json({ error: 'ID parameter is missing' }, { status: 400 });
    }

    // Authenticate user
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    await dbConnect();

    // Find the URL mapping first to perform authorization check
    const urlMapping = await Url.findById(id);

    if (!urlMapping) {
      return NextResponse.json({ error: 'URL mapping not found' }, { status: 404 });
    }

    // Authorize: check if the logged-in user owns this link
    if (!urlMapping.userId || urlMapping.userId.toString() !== token.id) {
      return NextResponse.json({ error: 'Unauthorized. You do not own this link.' }, { status: 403 });
    }

    // Perform the deletion
    await Url.findByIdAndDelete(id);

    revalidatePath('/dashboard');

    return NextResponse.json({ success: true, message: 'URL deleted successfully' });
  } catch (error) {
    console.error('Error deleting URL:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
