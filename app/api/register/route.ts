import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/db';
import Student from '../../models/Student';
import Counter from '../../models/Counter';

export async function POST(request: Request) {
    try {
        await dbConnect();
        const data = await request.json();

        // Branch-wise Form Number Generation
        let prefix = 'FG-';
        if (data.branch.includes('Karamveer')) prefix = 'KR-';
        else if (data.branch.includes('Godoli')) prefix = 'GS';
        else if (data.branch.includes('Krantismurti')) prefix = 'KS';
        else if (data.branch.includes('Karad')) prefix = 'K';

        // Atomic increment
        const counter = await Counter.findByIdAndUpdate(
            data.branch,
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
        );

        const seq = counter.seq;
        const formNo = `${prefix}${seq.toString().padStart(5, '0')}`;

        // Determine fees status
        let feesStatus = 'pending';
        if (data.paymentMode === 'full' && data.amountPaying >= 10000) {
            feesStatus = 'paid';
        } else if (data.paymentMode === 'installment') {
            feesStatus = 'partial';
        }

        // Determine course type description
        let courseType = [];
        if (data.instruments && data.instruments.length > 0) courseType.push('Instrumental');
        if (data.vocalSubject) courseType.push('Vocal');
        if (data.mainStyles && data.mainStyles.length > 0) courseType.push('Dance');

        // Create new student record
        const student = await Student.create({
            fullName: data.name,
            address: data.address,
            dob: data.dob,
            phone: data.phone.join(''), // Join array to string
            email: data.email,
            gender: data.age ? (Number(data.age) > 18 ? 'Adult' : 'Child') : 'N/A', // Simple inference or add field to form if needed

            branch: data.branch,
            formNo: formNo,
            admissionDate: data.Admissiondate || new Date(),
            musicType: courseType.join(' + ') || 'N/A',
            instruments: data.instruments,
            vocalStyle: data.vocalSubject,
            danceStyles: data.mainStyles,

            invoiceNumber: `INV-${Date.now()}`,

            parentName: data.signatures?.parent || 'N/A', // Using signature as proxy if parent name not explicit in form
            parentPhone: data.phone.join(''), // distinct parent phone? Form uses single phone array.
            parentOccupation: 'N/A', // Field not in form

            paymentMode: data.paymentMode,
            amountPaid: data.amountPaying,
            totalFee: 10000, // Assuming fixed total fee for now
            transactionId: data.transactionId,
            feesStatus: feesStatus
        });

        return NextResponse.json({ success: true, id: student._id }, { status: 201 });
    } catch (error) {
        console.error('Registration Error:', error);
        return NextResponse.json({ success: false, error: error instanceof Error ? error.message : 'Registration failed' }, { status: 500 });
    }
}
