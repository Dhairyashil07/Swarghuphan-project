import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import Student from '../../../models/Student';

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        await dbConnect();

        const student = await Student.findById(params.id);

        if (!student) {
            return NextResponse.json({ error: 'Student not found' }, { status: 404 });
        }

        // Construct course description
        let courseDesc = student.musicType || '';
        const details = [];
        if (student.instruments?.length > 0) details.push(student.instruments.join(', '));
        if (student.vocalStyle) details.push(student.vocalStyle);
        if (student.danceStyles?.length > 0) details.push(student.danceStyles.join(', '));

        if (details.length > 0) {
            courseDesc += ` (${details.join('; ')})`;
        }

        const invoiceData = {
            fullName: student.fullName,
            invoiceNumber: `INV-${student._id.toString().slice(-6).toUpperCase()}`,
            createdAt: student.registrationDate,
            branch: student.branch,
            musicType: student.musicType, // High level type
            instruments: student.instruments,
            vocalStyle: student.vocalStyle,
            danceStyles: student.danceStyles,
            amountPaid: student.amountPaid,
            transactionId: student.transactionId
        };

        return NextResponse.json(invoiceData);

    } catch (error) {
        console.error('Invoice Fetch Error:', error);
        return NextResponse.json({ error: 'Failed to fetch invoice' }, { status: 500 });
    }
}
