'use client';

import { useState } from 'react';
import { CheckCircleIcon, UserCircleIcon, TruckIcon } from '@heroicons/react/24/outline';

type UserType = 'tenant' | 'guest';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: UserType;
  vehicles: Vehicle[];
}

interface Vehicle {
  id: string;
  licensePlate: string;
  make: string;
  model: string;
  color: string;
}

interface ParkingRequest {
  id: string;
  userId: string;
  vehicleId: string;
  hours: number;
  status: 'pending' | 'approved' | 'rejected';
  startTime?: Date;
  endTime?: Date;
}

export default function Home() {
  const [currentStep, setCurrentStep] = useState<'home' | 'register' | 'parking' | 'success'>('home');
  const [users, setUsers] = useState<User[]>([]);
  const [parkingRequests, setParkingRequests] = useState<ParkingRequest[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [notification, setNotification] = useState<string>('');

  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    phone: '',
    type: 'tenant' as UserType,
  });

  const [vehicleForm, setVehicleForm] = useState({
    licensePlate: '',
    make: '',
    model: '',
    color: '',
  });

  const [parkingForm, setParkingForm] = useState({
    hours: 1,
  });

  const showNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(''), 5000);
  };

  const handleRegisterUser = () => {
    if (!userForm.name || !userForm.email || !userForm.phone) {
      showNotification('Please fill all user fields');
      return;
    }
    if (!vehicleForm.licensePlate || !vehicleForm.make || !vehicleForm.model) {
      showNotification('Please fill all vehicle fields');
      return;
    }

    const newVehicle: Vehicle = {
      id: `vehicle-${Date.now()}`,
      ...vehicleForm,
    };

    const newUser: User = {
      id: `user-${Date.now()}`,
      ...userForm,
      vehicles: [newVehicle],
    };

    setUsers([...users, newUser]);
    setUserForm({ name: '', email: '', phone: '', type: 'tenant' });
    setVehicleForm({ licensePlate: '', make: '', model: '', color: '' });

    showNotification(`✅ ${userForm.type.charAt(0).toUpperCase() + userForm.type.slice(1)} registered successfully! Confirmation sent to ${userForm.email} and ${userForm.phone}`);
    setCurrentStep('home');
  };

  const handleAddVehicle = (userId: string) => {
    if (!vehicleForm.licensePlate || !vehicleForm.make || !vehicleForm.model) {
      showNotification('Please fill all vehicle fields');
      return;
    }

    const newVehicle: Vehicle = {
      id: `vehicle-${Date.now()}`,
      ...vehicleForm,
    };

    setUsers(users.map(user =>
      user.id === userId
        ? { ...user, vehicles: [...user.vehicles, newVehicle] }
        : user
    ));

    setVehicleForm({ licensePlate: '', make: '', model: '', color: '' });
    showNotification('✅ Second vehicle registered successfully!');
  };

  const handleParkingRequest = () => {
    if (!selectedUser) {
      showNotification('Please select a user');
      return;
    }

    const selectedVehicle = selectedUser.vehicles[selectedUser.vehicles.length - 1];

    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + parkingForm.hours * 60 * 60 * 1000);

    const newRequest: ParkingRequest = {
      id: `parking-${Date.now()}`,
      userId: selectedUser.id,
      vehicleId: selectedVehicle.id,
      hours: parkingForm.hours,
      status: 'approved',
      startTime,
      endTime,
    };

    setParkingRequests([...parkingRequests, newRequest]);

    const message = `✅ Parking approved for ${parkingForm.hours} hour(s)!\n\n` +
                   `Vehicle: ${selectedVehicle.make} ${selectedVehicle.model} (${selectedVehicle.licensePlate})\n` +
                   `Duration: ${parkingForm.hours} hour(s)\n` +
                   `Valid until: ${endTime.toLocaleString()}\n\n` +
                   `Confirmation sent to:\n` +
                   `📧 ${selectedUser.email}\n` +
                   `📱 ${selectedUser.phone}`;

    showNotification(message);
    setCurrentStep('success');
    setParkingForm({ hours: 1 });
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">🅿️ Parking Management</h1>
          <p className="text-gray-600">Register users and manage parking slots</p>
        </div>

        {/* Notification */}
        {notification && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 whitespace-pre-line">{notification}</p>
          </div>
        )}

        {/* Home View */}
        {currentStep === 'home' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <button
                onClick={() => setCurrentStep('register')}
                className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border-2 border-transparent hover:border-primary-500"
              >
                <UserCircleIcon className="h-12 w-12 text-primary-600 mx-auto mb-3" />
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Register User</h2>
                <p className="text-gray-600">Register new tenant or guest with vehicle</p>
              </button>

              <button
                onClick={() => setCurrentStep('parking')}
                className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border-2 border-transparent hover:border-primary-500"
                disabled={users.length === 0}
              >
                <TruckIcon className="h-12 w-12 text-primary-600 mx-auto mb-3" />
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Request Parking</h2>
                <p className="text-gray-600">Park a registered vehicle</p>
              </button>
            </div>

            {/* Registered Users */}
            {users.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Registered Users ({users.length})</h3>
                <div className="space-y-3">
                  {users.map(user => (
                    <div key={user.id} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold text-gray-900">{user.name}</p>
                          <p className="text-sm text-gray-600">{user.type.toUpperCase()}</p>
                        </div>
                        <span className="px-2 py-1 bg-primary-100 text-primary-800 text-xs rounded">
                          {user.vehicles.length} vehicle(s)
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">📧 {user.email}</p>
                      <p className="text-sm text-gray-600">📱 {user.phone}</p>
                      <div className="mt-2 space-y-1">
                        {user.vehicles.map(vehicle => (
                          <p key={vehicle.id} className="text-xs text-gray-500">
                            🚗 {vehicle.make} {vehicle.model} - {vehicle.licensePlate}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Active Parking */}
            {parkingRequests.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Parking History ({parkingRequests.length})</h3>
                <div className="space-y-3">
                  {parkingRequests.map(request => {
                    const user = users.find(u => u.id === request.userId);
                    const vehicle = user?.vehicles.find(v => v.id === request.vehicleId);
                    return (
                      <div key={request.id} className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-semibold text-gray-900">{user?.name}</p>
                            <p className="text-sm text-gray-600">
                              {vehicle?.make} {vehicle?.model} ({vehicle?.licensePlate})
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {request.hours} hour(s) - Valid until {request.endTime?.toLocaleString()}
                            </p>
                          </div>
                          <span className="px-2 py-1 bg-green-600 text-white text-xs rounded">
                            APPROVED
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Register View */}
        {currentStep === 'register' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Register User & Vehicle</h2>

            <div className="space-y-6">
              {/* User Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">User Details</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">User Type</label>
                    <select
                      value={userForm.type}
                      onChange={(e) => setUserForm({ ...userForm, type: e.target.value as UserType })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="tenant">Tenant</option>
                      <option value="guest">Guest</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={userForm.name}
                      onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={userForm.email}
                      onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="john@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <input
                      type="tel"
                      value={userForm.phone}
                      onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="+1 234 567 8900"
                    />
                  </div>
                </div>
              </div>

              {/* Vehicle Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Vehicle Details</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">License Plate</label>
                    <input
                      type="text"
                      value={vehicleForm.licensePlate}
                      onChange={(e) => setVehicleForm({ ...vehicleForm, licensePlate: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="ABC-1234"
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Make</label>
                      <input
                        type="text"
                        value={vehicleForm.make}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, make: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="Toyota"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
                      <input
                        type="text"
                        value={vehicleForm.model}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, model: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="Camry"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
                    <input
                      type="text"
                      value={vehicleForm.color}
                      onChange={(e) => setVehicleForm({ ...vehicleForm, color: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="Blue"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setCurrentStep('home')}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRegisterUser}
                  className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-semibold"
                >
                  Register
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Parking Request View */}
        {currentStep === 'parking' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Request Parking Slot</h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select User</label>
                <select
                  onChange={(e) => {
                    const user = users.find(u => u.id === e.target.value);
                    setSelectedUser(user || null);
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">Choose a user...</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.type}) - {user.vehicles.length} vehicle(s)
                    </option>
                  ))}
                </select>
              </div>

              {selectedUser && (
                <>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-2">User Information</h4>
                    <p className="text-sm text-gray-600">📧 {selectedUser.email}</p>
                    <p className="text-sm text-gray-600">📱 {selectedUser.phone}</p>
                    <div className="mt-3">
                      <h5 className="font-medium text-gray-900 mb-1">Vehicles:</h5>
                      {selectedUser.vehicles.map((vehicle, idx) => (
                        <p key={vehicle.id} className="text-sm text-gray-600">
                          {idx + 1}. {vehicle.make} {vehicle.model} - {vehicle.licensePlate}
                        </p>
                      ))}
                    </div>

                    {selectedUser.vehicles.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <h5 className="font-medium text-gray-900 mb-3">Add Second Vehicle</h5>
                        <div className="space-y-3">
                          <input
                            type="text"
                            placeholder="License Plate"
                            value={vehicleForm.licensePlate}
                            onChange={(e) => setVehicleForm({ ...vehicleForm, licensePlate: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              placeholder="Make"
                              value={vehicleForm.make}
                              onChange={(e) => setVehicleForm({ ...vehicleForm, make: e.target.value })}
                              className="px-3 py-2 border border-gray-300 rounded text-sm"
                            />
                            <input
                              type="text"
                              placeholder="Model"
                              value={vehicleForm.model}
                              onChange={(e) => setVehicleForm({ ...vehicleForm, model: e.target.value })}
                              className="px-3 py-2 border border-gray-300 rounded text-sm"
                            />
                          </div>
                          <input
                            type="text"
                            placeholder="Color"
                            value={vehicleForm.color}
                            onChange={(e) => setVehicleForm({ ...vehicleForm, color: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                          />
                          <button
                            onClick={() => handleAddVehicle(selectedUser.id)}
                            className="w-full px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm font-medium"
                          >
                            Add Vehicle
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Parking Duration (hours)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="24"
                      value={parkingForm.hours}
                      onChange={(e) => setParkingForm({ ...parkingForm, hours: parseInt(e.target.value) || 1 })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                </>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setCurrentStep('home');
                    setSelectedUser(null);
                  }}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleParkingRequest}
                  disabled={!selectedUser}
                  className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  Request Parking
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Success View */}
        {currentStep === 'success' && (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <CheckCircleIcon className="h-20 w-20 text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Parking Approved!</h2>
            <p className="text-gray-600 mb-6">Confirmation has been sent to email and phone</p>
            <button
              onClick={() => setCurrentStep('home')}
              className="px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-semibold"
            >
              Back to Home
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
