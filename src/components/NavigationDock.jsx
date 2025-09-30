import { motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { Button } from './ui/button';

const NavigationDock = () => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 z-50">
      <div className="flex justify-center items-center gap-8 max-w-md mx-auto">
        <NavLink to="/add-student" className="flex-1">
          {({ isActive }) => (
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Button
                variant={isActive ? "default" : "outline"}
                className={`w-full h-12 text-sm font-medium ${
                  isActive
                    ? 'bg-black text-white hover:bg-gray-800'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Ajouter un élève
              </Button>
            </motion.div>
          )}
        </NavLink>

        <NavLink to="/students" className="flex-1">
          {({ isActive }) => (
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Button
                variant={isActive ? "default" : "outline"}
                className={`w-full h-12 text-sm font-medium ${
                  isActive
                    ? 'bg-black text-white hover:bg-gray-800'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Tous les élèves
              </Button>
            </motion.div>
          )}
        </NavLink>
      </div>
    </div>
  );
};

export default NavigationDock;