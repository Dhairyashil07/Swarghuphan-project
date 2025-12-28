import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import Counter from '../../models/Counter';

export async function GET(request: Request) {
    try {
        await dbConnect();
        const { searchParams } = new URL(request.url);
        const branch = searchParams.get('branch');

        if (!branch) {
            return NextResponse.json({ error: 'Branch is required' }, { status: 400 });
        }

        // Just preview the next number, don't increment
        const counter = await Counter.findById(branch);
        let currentSeq = 0;
        if (counter) {
            currentSeq = counter.seq;
        }

        const nextSeq = currentSeq + 1;

        // Logic to format: Prefix + Padded Number
        // Karamveer nagar satara -> KR-
        // Godoli satara -> GS
        // Krantismurti satara -> KS
        // Karad -> K

        let prefix = 'FG-'; // Fallback
        if (branch.includes('Karamveer')) prefix = 'KR-';
        else if (branch.includes('Godoli')) prefix = 'GS'; // User said GS00001
        else if (branch.includes('Krantismurti')) prefix = 'KS'; // User said KS00001
        else if (branch.includes('Karad')) prefix = 'K'; // User said K00001

        const paddedSeq = nextSeq.toString().padStart(5, '0');
        const nextFormNo = `${prefix}${paddedSeq}`;

        return NextResponse.json({ formNo: nextFormNo });
    } catch (error) {
        console.error('Error fetching next form No:', error);
        return NextResponse.json({ error: 'Failed to fetch form no' }, { status: 500 });
    }
}
