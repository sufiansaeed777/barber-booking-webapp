import React, { useState, useEffect } from 'react';
import axios from 'axios';
import dayjs from 'dayjs';

interface Service {
  _id: string;
  name: string;
  price: number;
}

interface Appointment {
  _id: string;
  customerName: string;
  customerPhone: string;
  email?: string;
  serviceId: Service;
  date: string;
  startTime: string;
  endTime: string;
  paymentStatus: 'pending' | 'completed' | 'failed';
  paymentMethod?: string;
  fadeStyle?: string;
  addOns?: Service[];
  createdAt: string;
}

const AdminView: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'paid' | 'pending'>('all');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const endpoint = filter === 'paid' 
        ? '/api/appointments/admin/paid'
        : '/api/appointments/admin/all';
      
      const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${endpoint}`);
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredAppointments = () => {
    if (filter === 'all') return appointments;
    if (filter === 'paid') return appointments.filter(apt => apt.paymentStatus === 'completed');
    if (filter === 'pending') return appointments.filter(apt => apt.paymentStatus === 'pending');
    return appointments;
  };

  const calculateTotal = (appointment: Appointment) => {
    let total = appointment.serviceId.price;
    if (appointment.addOns && appointment.addOns.length > 0) {
      total += appointment.addOns.reduce((sum, addon) => sum + addon.price, 0);
    }
    return total;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  const filteredAppointments = getFilteredAppointments();

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin - All Appointments</h1>
        
        <div className="mb-6 flex gap-4">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
          >
            All ({appointments.length})
          </button>
          <button
            onClick={() => setFilter('paid')}
            className={`px-4 py-2 rounded ${filter === 'paid' ? 'bg-green-600 text-white' : 'bg-white text-gray-700'}`}
          >
            Paid ({appointments.filter(apt => apt.paymentStatus === 'completed').length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded ${filter === 'pending' ? 'bg-yellow-600 text-white' : 'bg-white text-gray-700'}`}
          >
            Pending ({appointments.filter(apt => apt.paymentStatus === 'pending').length})
          </button>
          <button
            onClick={fetchAppointments}
            className="ml-auto px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            Refresh
          </button>
        </div>

        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Service
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Payment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAppointments.map((appointment) => (
                <tr key={appointment._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{appointment.customerName}</div>
                      <div className="text-sm text-gray-500">{appointment.customerPhone}</div>
                      {appointment.email && (
                        <div className="text-sm text-gray-500">{appointment.email}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm text-gray-900">{appointment.serviceId.name}</div>
                      {appointment.fadeStyle && appointment.fadeStyle !== 'none' && (
                        <div className="text-sm text-gray-500">
                          {appointment.fadeStyle.split('-').map(word => 
                            word.charAt(0).toUpperCase() + word.slice(1)
                          ).join(' ')}
                        </div>
                      )}
                      {appointment.addOns && appointment.addOns.length > 0 && (
                        <div className="text-sm text-gray-500">
                          + {appointment.addOns.length} add-on(s)
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm text-gray-900">
                        {dayjs(appointment.date).format('DD/MM/YYYY')}
                      </div>
                      <div className="text-sm text-gray-500">
                        {appointment.startTime} - {appointment.endTime}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        appointment.paymentStatus === 'completed' 
                          ? 'bg-green-100 text-green-800'
                          : appointment.paymentStatus === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {appointment.paymentStatus}
                      </span>
                      {appointment.paymentMethod && (
                        <div className="text-xs text-gray-500 mt-1">
                          {appointment.paymentMethod}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    £{calculateTotal(appointment).toFixed(2)}
                    {appointment.paymentStatus === 'completed' && (
                      <div className="text-xs text-gray-500">
                        Deposit: £10.00
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {dayjs(appointment.createdAt).format('DD/MM/YY HH:mm')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredAppointments.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No appointments found
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminView;