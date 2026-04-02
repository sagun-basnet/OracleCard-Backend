import Prisma from '../utils/prismaClient';
import { AppError } from '../utils/AppError';
import { RegisterDeviceInput } from '../validations/device.schema';

const deviceService = {
  async registerDevice(userId: number, deviceData: RegisterDeviceInput) {
    const { platform, token } = deviceData;

    // Check if a device token already exists for this user and platform
    const existingDevice = await Prisma.deviceToken.findFirst({
      where: {
        userId: userId,
        platform: platform,
      },
    });

    if (existingDevice) {
      // Update existing device token
      const updatedDevice = await Prisma.deviceToken.update({
        where: { id: existingDevice.id },
        data: { token: token, lastUsedAt: new Date() },
      });
      return updatedDevice;
    } else {
      // Create new device token
      const newDevice = await Prisma.deviceToken.create({
        data: {
          userId: userId,
          platform: platform,
          token: token,
          lastUsedAt: new Date(),
        },
      });
      return newDevice;
    }
  },

  async unregisterDevice(userId: number, token: string) {
    const deletedDevice = await Prisma.deviceToken.deleteMany({
      where: {
        userId: userId,
        token: token,
      },
    });

    if (deletedDevice.count === 0) {
      throw new AppError(404, 'error', 'Device token not found for this user.');
    }

    return { message: 'Device unregistered successfully' };
  },
};

export default deviceService;
